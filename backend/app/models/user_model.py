from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List
from enum import Enum
from datetime import datetime
from bson import ObjectId
from .pyobjectid import PyObjectId
from .item_model import ItemModel

class RentalItem(BaseModel):
    item_id: str
    rental_date: datetime
    returned: bool = False
    return_date: Optional[datetime] = None

class UserModel(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    phone: str = Field(..., unique=True)
    rentals: List[RentalItem] = []

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_schema_extra={
            "example": {
                "phone": "5551234567",
                "rentals": []
            }
        }
    )
