from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from enum import Enum
from datetime import datetime
from bson import ObjectId
from .pyobjectid import PyObjectId

class TransactionType(str, Enum):
    SALE = "Sale"
    RENTAL = "Rental"
    RETURN = "Return"

class TransactionItem(BaseModel):
    item_id: str
    name: str
    price: float
    quantity: int = 1

class TransactionModel(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    type: TransactionType
    date: datetime = Field(default_factory=datetime.utcnow)
    total_amount: float
    items: List[TransactionItem]
    customer_phone: Optional[str] = None # Optional for Sales, Required for Rental/Return
    employee_username: str

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_schema_extra={
            "example": {
                "type": "Sale",
                "total_amount": 15.99,
                "items": [{"item_id": "101", "name": "Item A", "price": 15.99}],
                "employee_username": "cashier1"
            }
        }
    )
