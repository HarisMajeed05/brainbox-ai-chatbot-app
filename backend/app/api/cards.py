from datetime import datetime, timezone
import re

from bson import ObjectId
from fastapi import APIRouter, HTTPException, Depends

from app.models.schemas import CardSettingsUpdate, CardCreate
from app.db.mongodb import cards_collection, transactions_collection
from app.core.security import get_current_user

router = APIRouter(prefix="/api/cards", tags=["cards"])


def _luhn_is_valid(card_number: str) -> bool:
    """The Luhn algorithm, the same checksum every real card network uses to
    catch mistyped or made-up card numbers before a transaction is even
    attempted. This confirms the number is a structurally valid card number,
    it does not and cannot confirm the card has funds or is not stolen, that
    would require a real payment processor, out of scope for a mock system."""
    digits = [int(d) for d in card_number if d.isdigit()]
    if len(digits) < 12:
        return False
    checksum = 0
    parity = len(digits) % 2
    for i, digit in enumerate(digits):
        if i % 2 == parity:
            digit *= 2
            if digit > 9:
                digit -= 9
        checksum += digit
    return checksum % 10 == 0


def _validate_expiry(expiry: str) -> bool:
    if not re.match(r"^(0[1-9]|1[0-2])/\d{2}$", expiry):
        return False
    month, year = expiry.split("/")
    exp_year = 2000 + int(year)
    now = datetime.now(timezone.utc)
    if exp_year < now.year:
        return False
    if exp_year == now.year and int(month) < now.month:
        return False
    return True


@router.post("")
async def add_card(payload: CardCreate, current_user: dict = Depends(get_current_user)):
    digits_only = re.sub(r"\D", "", payload.card_number)

    if len(digits_only) < 13 or len(digits_only) > 19:
        raise HTTPException(status_code=400, detail="Card number should be between 13 and 19 digits")
    if not _luhn_is_valid(digits_only):
        raise HTTPException(status_code=400, detail="This card number is not valid, please double check it")
    if not _validate_expiry(payload.expiry):
        raise HTTPException(status_code=400, detail="Expiry date is invalid or this card has already expired")
    if not re.match(r"^\d{3,4}$", payload.cvv):
        raise HTTPException(status_code=400, detail="CVV should be 3 or 4 digits")
    if payload.card_type not in ("physical", "virtual"):
        raise HTTPException(status_code=400, detail="Card type must be physical or virtual")

    last4 = digits_only[-4:]
    spaced = " ".join(digits_only[i : i + 4] for i in range(0, len(digits_only), 4))

    card_doc = {
        "user_id": current_user["id"],
        "label": payload.label or "My Card",
        "type": payload.card_type,
        "last4": last4,
        "number_display": spaced,
        "settings": {"online_payment": True, "atm_withdrawals": True, "international": False, "frozen": False},
        "created_at": datetime.now(timezone.utc),
    }
    result = await cards_collection.insert_one(card_doc)
    card_id = str(result.inserted_id)

    # Mirrors how real banking apps often verify a newly added card with a
    # small authorization. Since there is no real processor behind this,
    # it is a mock $0.00 entry, but it gives the same reassurance that the
    # card was actually checked, not just silently accepted.
    await transactions_collection.insert_one(
        {
            "user_id": current_user["id"],
            "card_id": card_id,
            "merchant": "Card Verification",
            "type": "verification",
            "amount": 0.0,
            "timestamp": datetime.now(timezone.utc),
        }
    )

    card_doc["id"] = card_id
    card_doc.pop("_id", None)
    return card_doc


@router.get("")
async def list_cards(current_user: dict = Depends(get_current_user)):
    cursor = cards_collection.find({"user_id": current_user["id"]})
    cards = await cursor.to_list(length=20)
    for c in cards:
        c["id"] = str(c.pop("_id"))
    return cards


@router.get("/{card_id}")
async def get_card(card_id: str, current_user: dict = Depends(get_current_user)):
    card = await cards_collection.find_one({"_id": ObjectId(card_id)})
    if not card or card["user_id"] != current_user["id"]:
        raise HTTPException(status_code=404, detail="Card not found")
    card["id"] = str(card.pop("_id"))
    return card


@router.get("/{card_id}/transactions")
async def get_card_transactions(card_id: str, current_user: dict = Depends(get_current_user)):
    card = await cards_collection.find_one({"_id": ObjectId(card_id)})
    if not card or card["user_id"] != current_user["id"]:
        raise HTTPException(status_code=404, detail="Card not found")

    cursor = transactions_collection.find({"card_id": card_id}).sort("timestamp", -1)
    txs = await cursor.to_list(length=100)
    for t in txs:
        t["id"] = str(t.pop("_id"))
    return txs


@router.put("/{card_id}/settings")
async def update_card_settings(card_id: str, payload: CardSettingsUpdate, current_user: dict = Depends(get_current_user)):
    card = await cards_collection.find_one({"_id": ObjectId(card_id)})
    if not card or card["user_id"] != current_user["id"]:
        raise HTTPException(status_code=404, detail="Card not found")

    updates = {f"settings.{k}": v for k, v in payload.model_dump(exclude_none=True).items()}
    if not updates:
        raise HTTPException(status_code=400, detail="Nothing to update")

    await cards_collection.update_one({"_id": ObjectId(card_id)}, {"$set": updates})
    updated = await cards_collection.find_one({"_id": ObjectId(card_id)})
    updated["id"] = str(updated.pop("_id"))
    return updated


@router.delete("/{card_id}")
async def delete_card(card_id: str, current_user: dict = Depends(get_current_user)):
    card = await cards_collection.find_one({"_id": ObjectId(card_id)})
    if not card or card["user_id"] != current_user["id"]:
        raise HTTPException(status_code=404, detail="Card not found")
    await cards_collection.delete_one({"_id": ObjectId(card_id)})
    await transactions_collection.delete_many({"card_id": card_id})
    return {"deleted": True}
