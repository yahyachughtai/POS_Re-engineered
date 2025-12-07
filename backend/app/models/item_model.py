from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from enum import Enum
from bson import ObjectId
from .pyobjectid import PyObjectId

class ItemCategory(str, Enum):
    SALE = "Sale"
    RENTAL = "Rental"

class ItemModel(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    item_id: str = Field(..., description="Legacy Item ID")
    name: str
    category: ItemCategory
    price: float
    quantity: int
    
    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_schema_extra={
            "example": {
                "item_id": "1001",
                "name": "Movie A",
                "category": "Rental",
                "price": 5.99,
                "quantity": 10
            }
        }
    )
