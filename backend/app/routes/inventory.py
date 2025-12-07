from fastapi import APIRouter, HTTPException, Depends, status
from typing import List
from app.database import get_database
from app.models.item_model import ItemModel
from bson import ObjectId

router = APIRouter()

@router.get("/items", response_model=List[ItemModel])
async def get_items(db = Depends(get_database)):
    items = await db["items"].find().to_list(1000)
    return items

@router.post("/items", response_model=ItemModel, status_code=status.HTTP_201_CREATED)
async def create_item(item: ItemModel, db = Depends(get_database)):
    item_dict = item.dict(by_alias=True)
    if "_id" in item_dict:
        del item_dict["_id"] # Let Mongo generate it
        
    # Check if item_id already exists (legacy ID)
    existing = await db["items"].find_one({"item_id": item.item_id})
    if existing:
        raise HTTPException(status_code=400, detail="Item ID already exists")

    new_item = await db["items"].insert_one(item_dict)
    created_item = await db["items"].find_one({"_id": new_item.inserted_id})
    return created_item

@router.put("/items/{id}", response_model=ItemModel)
async def update_item(id: str, item: ItemModel, db = Depends(get_database)):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid ID")
        
    item_dict = item.dict(exclude_unset=True, by_alias=True)
    if "_id" in item_dict:
        del item_dict["_id"]

    result = await db["items"].update_one(
        {"_id": ObjectId(id)},
        {"$set": item_dict}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
        
    updated_item = await db["items"].find_one({"_id": ObjectId(id)})
    return updated_item

@router.delete("/items/{id}")
async def delete_item(id: str, db = Depends(get_database)):
    if not ObjectId.is_valid(id):
        raise HTTPException(status_code=400, detail="Invalid ID")
        
    result = await db["items"].delete_one({"_id": ObjectId(id)})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Item not found")
        
    return {"message": "Item deleted"}
