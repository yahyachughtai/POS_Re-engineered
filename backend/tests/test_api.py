import random
import string
from fastapi.testclient import TestClient
from app.main import app
import pytest

client = TestClient(app)

def get_random_string(length=6):
    return ''.join(random.choices(string.ascii_lowercase, k=length))

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"message": "Welcome to the POS System API"}

def test_admin_employee_flow():
    # 1. Create Employee
    username = f"admin_{get_random_string()}"
    data = {
        "username": username,
        "name": "Test Admin",
        "password": "pass",
        "position": "Admin"
    }
    response = client.post("/employees", json=data)
    assert response.status_code == 201
    emp_id = response.json()["_id"]

    # 2. Get Employees
    response = client.get("/employees")
    assert response.status_code == 200
    assert len(response.json()) > 0

    # 3. Login
    login_data = {"username": username, "password": "pass"}
    response = client.post("/login", json=login_data)
    assert response.status_code == 200
    assert response.json()["token"].startswith("fake-jwt")

    # 4. Delete Employee
    response = client.delete(f"/employees/{emp_id}")
    assert response.status_code == 200

def test_inventory_flow():
    # 1. Create Item
    item_id = f"IT_{get_random_string()}"
    data = {
        "item_id": item_id,
        "name": "Test Item",
        "category": "Sale",
        "price": 10.0,
        "quantity": 5
    }
    response = client.post("/items", json=data)
    assert response.status_code == 201
        
    # 2. Get Items
    response = client.get("/items")
    assert response.status_code == 200
    
    # Clean up (find id from list)
    items = response.json()
    test_item = next((i for i in items if i["item_id"] == item_id), None)
    if test_item:
        client.delete(f"/items/{test_item['_id']}")
