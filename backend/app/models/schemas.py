from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class ProfileUpdate(BaseModel):
    name: Optional[str] = None


class PasswordChange(BaseModel):
    current_password: str
    new_password: str


class ChatRequest(BaseModel):
    message: str
    chat_id: Optional[str] = None
    category: Optional[str] = None
    title: Optional[str] = None


class ChatResponse(BaseModel):
    answer: str
    chat_id: str


class CardSettingsUpdate(BaseModel):
    online_payment: Optional[bool] = None
    atm_withdrawals: Optional[bool] = None
    international: Optional[bool] = None
    frozen: Optional[bool] = None


class CardCreate(BaseModel):
    label: str
    card_type: str  # "physical" or "virtual"
    card_number: str
    expiry: str  # MM/YY
    cvv: str
    cardholder_name: str
