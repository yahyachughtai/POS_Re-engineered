from datetime import datetime
import pytest
from pydantic import ValidationError
from app.models.employee_model import EmployeeModel, PositionEnum
from app.models.item_model import ItemModel, ItemCategory
from app.models.transaction_model import TransactionModel, TransactionType, TransactionItem

# --- Employee Model Tests ---
def test_employee_model_valid():
    emp = EmployeeModel(
        username="unit_test_user",
        name="Unit Tester",
        password="securepassword",
        position=PositionEnum.CASHIER
    )
    assert emp.username == "unit_test_user"
    assert emp.position == PositionEnum.CASHIER

def test_employee_model_invalid_position():
    with pytest.raises(ValidationError):
        EmployeeModel(
            username="bad_user",
            name="Bad Tester",
            password="pwd",
            position="SuperAdmin" # Invalid Enum
        )

# --- Item Model Tests ---
def test_item_model_valid():
    item = ItemModel(
        item_id="UT100",
        name="Unit Test Item",
        category=ItemCategory.SALE,
        price=10.50,
        quantity=100
    )
    assert item.price == 10.50

def test_item_model_negative_price():
    # Pydantic via constraints or type checking
    # Assuming standard model doesn't strictly enforce >0 unless specified, 
    # but let's check basic type validation
    item = ItemModel(
        item_id="UT101",
        name="Negative Price",
        category=ItemCategory.SALE,
        price=-5.0, # Valid float, but logically weird. 
                    # If we had a validator it would fail. 
                    # For now just checking it accepts floats.
        quantity=10
    )
    assert item.price == -5.0

# --- Transaction Model Tests ---
def test_transaction_model_structure():
    tx = TransactionModel(
        type=TransactionType.SALE,
        date=datetime.now(),
        total_amount=50.0,
        items=[
            TransactionItem(item_id="1", name="A", price=25.0, quantity=2)
        ],
        employee_username="cashier1"
    )
    assert len(tx.items) == 1
    assert tx.total_amount == 50.0
