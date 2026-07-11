from motor.motor_asyncio import AsyncIOMotorClient

from app.core.config import settings

client = AsyncIOMotorClient(settings.mongodb_uri)
db = client[settings.mongodb_db_name]

users_collection = db["users"]
chats_collection = db["chats"]
messages_collection = db["messages"]
cards_collection = db["cards"]
transactions_collection = db["transactions"]
