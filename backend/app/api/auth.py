from datetime import datetime, timezone
import random

from fastapi import APIRouter, HTTPException, Depends
from bson import ObjectId

from app.models.schemas import UserSignup, UserLogin, TokenResponse, ProfileUpdate, PasswordChange
from app.core.security import hash_password, verify_password, create_access_token, get_current_user
from app.db.mongodb import users_collection, cards_collection, transactions_collection

router = APIRouter(prefix="/api/auth", tags=["auth"])

MOCK_MERCHANTS = [
    ("Gym", "payment", -40.99),
    ("AI Bank", "deposit", 460.00),
    ("McDonald's", "payment", -34.10),
    ("Spotify", "payment", -9.99),
    ("Freelance Client", "deposit", 320.10),
    ("Uber", "payment", -18.40),
    ("Amazon", "payment", -67.25),
]


async def _seed_mock_data(user_id: str):
    """New accounts get believable fake cards and transactions so the demo
    feels real immediately, none of this touches real payment rails."""
    card_docs = [
        {
            "user_id": user_id,
            "label": "Mastercard Platinum",
            "type": "physical",
            "last4": "8979",
            "number_display": "5698 5624 6766 8979",
            "settings": {"online_payment": True, "atm_withdrawals": True, "international": False, "frozen": False},
            "created_at": datetime.now(timezone.utc),
        },
        {
            "user_id": user_id,
            "label": "Mastercard Silver",
            "type": "virtual",
            "last4": "1987",
            "number_display": "5562 5568 9577 1987",
            "settings": {"online_payment": True, "atm_withdrawals": False, "international": True, "frozen": False},
            "created_at": datetime.now(timezone.utc),
        },
    ]
    result = await cards_collection.insert_many(card_docs)
    card_ids = result.inserted_ids

    now = datetime.now(timezone.utc)
    tx_docs = []
    for i in range(10):
        merchant, tx_type, base_amount = random.choice(MOCK_MERCHANTS)
        amount = round(base_amount * random.uniform(0.7, 1.3), 2)
        tx_docs.append(
            {
                "user_id": user_id,
                "card_id": str(random.choice(card_ids)),
                "merchant": merchant,
                "type": tx_type,
                "amount": amount,
                "timestamp": now,
            }
        )
    if tx_docs:
        await transactions_collection.insert_many(tx_docs)


@router.post("/signup", response_model=TokenResponse)
async def signup(payload: UserSignup):
    existing = await users_collection.find_one({"email": payload.email})
    if existing:
        raise HTTPException(status_code=400, detail="An account with this email already exists")

    user_doc = {
        "name": payload.name,
        "email": payload.email,
        "password_hash": hash_password(payload.password),
        "created_at": datetime.now(timezone.utc),
    }
    result = await users_collection.insert_one(user_doc)
    user_id = str(result.inserted_id)

    await _seed_mock_data(user_id)

    token = create_access_token(user_id)
    return TokenResponse(
        access_token=token,
        user={"id": user_id, "name": payload.name, "email": payload.email},
    )


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin):
    user = await users_collection.find_one({"email": payload.email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user_id = str(user["_id"])
    token = create_access_token(user_id)
    return TokenResponse(
        access_token=token,
        user={"id": user_id, "name": user["name"], "email": user["email"]},
    )


@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return {"id": current_user["id"], "name": current_user["name"], "email": current_user["email"]}


@router.put("/me")
async def update_profile(payload: ProfileUpdate, current_user: dict = Depends(get_current_user)):
    if payload.name is None:
        raise HTTPException(status_code=400, detail="Nothing to update")
    await users_collection.update_one({"_id": ObjectId(current_user["id"])}, {"$set": {"name": payload.name}})
    return {"id": current_user["id"], "name": payload.name, "email": current_user["email"]}


@router.post("/change-password")
async def change_password(payload: PasswordChange, current_user: dict = Depends(get_current_user)):
    user = await users_collection.find_one({"_id": ObjectId(current_user["id"])})
    if not verify_password(payload.current_password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Current password is incorrect")
    if len(payload.new_password) < 8:
        raise HTTPException(status_code=400, detail="New password must be at least 8 characters")
    new_hash = hash_password(payload.new_password)
    await users_collection.update_one({"_id": ObjectId(current_user["id"])}, {"$set": {"password_hash": new_hash}})
    return {"message": "Password updated successfully"}
