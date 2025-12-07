from fastapi import APIRouter, HTTPException, Depends, status
from app.database import get_database
from app.models.transaction_model import TransactionModel, TransactionType, TransactionItem
from app.models.user_model import UserModel, RentalItem
from app.models.item_model import ItemModel
from datetime import datetime
from bson import ObjectId

router = APIRouter()

@router.post("/transactions", response_model=TransactionModel, status_code=status.HTTP_201_CREATED)
async def create_transaction(transaction: TransactionModel, db = Depends(get_database)):
    # 1. Validate Items & Stock
    for item in transaction.items:
        # Find item by legacy item_id or new _id? Model uses item_id as input
        # Legacy item_id is easier for user entry
        db_item = await db["items"].find_one({"item_id": item.item_id})
        if not db_item:
            raise HTTPException(status_code=400, detail=f"Item {item.item_id} not found")
        
        if transaction.type != TransactionType.RETURN:
            if db_item["quantity"] < item.quantity:
                 raise HTTPException(status_code=400, detail=f"Insufficient stock for {db_item['name']}")

    # 2. Process Stock Changes
    for item in transaction.items:
        increment = item.quantity if transaction.type == TransactionType.RETURN else -item.quantity
        await db["items"].update_one(
            {"item_id": item.item_id},
            {"$inc": {"quantity": increment}}
        )

    # 3. Handle Rental Logic (User Association)
    if transaction.type == TransactionType.RENTAL:
        if not transaction.customer_phone:
            raise HTTPException(status_code=400, detail="Customer phone required for rentals")
        
        # Find or Create User
        user = await db["users"].find_one({"phone": transaction.customer_phone})
        if not user:
             # Create new user on fly
             new_user = {"phone": transaction.customer_phone, "rentals": []}
             await db["users"].insert_one(new_user)
        
        # Add items to user's rental list
        rental_items = []
        for item in transaction.items:
            rental_items.append({
                "item_id": item.item_id,
                "rental_date": transaction.date,
                "returned": False
            })
        
        await db["users"].update_one(
            {"phone": transaction.customer_phone},
            {"$push": {"rentals": {"$each": rental_items}}}
        )

    # 4. Handle Return Logic (Update User Rental Status)
    if transaction.type == TransactionType.RETURN:
        if not transaction.customer_phone:
            raise HTTPException(status_code=400, detail="Customer phone required for returns")
            
        user = await db["users"].find_one({"phone": transaction.customer_phone})
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
            
        # Update specific rentals to returned=True
        # This is tricky because a user might have multiple rentals of same item.
        # We greedily mark the oldest unreturned matching item as returned.
        
        for item in transaction.items:
            # We need to find the specific array element index to update
            # Using array filters is better
            # For simplicity in this migration: fetch, update in memory, save.
            
            # Re-fetch user to get latest state
            user = await db["users"].find_one({"phone": transaction.customer_phone}) 
            rentals = user.get("rentals", [])
            
            found = False
            for r in rentals:
                if r["item_id"] == item.item_id and not r["returned"]:
                    r["returned"] = True
                    r["return_date"] = datetime.utcnow()
                    found = True
                    break # Mark one instance as returned
            
            if not found:
                # Warning: Returning an item that wasn't marked as rented? 
                # Allow it for now (legacy system might be out of sync), or strict?
                # Let's allow it but log? Or just strict?
                pass
            
            await db["users"].update_one(
                {"_id": user["_id"]},
                {"$set": {"rentals": rentals}}
            )

    # 5. Save Transaction Record
    tx_dict = transaction.dict(by_alias=True)
    if "_id" in tx_dict:
        del tx_dict["_id"]
        
    inserted_tx = await db["transactions"].insert_one(tx_dict)
    created_tx = await db["transactions"].find_one({"_id": inserted_tx.inserted_id})
    return created_tx
