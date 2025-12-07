from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, sales, inventory, admin


from app.database import db

app = FastAPI(title="POS System API", version="1.0.0")

@app.on_event("startup")
async def startup_db_client():
    db.connect()

@app.on_event("shutdown")
async def shutdown_db_client():
    db.close()


# CORS Configuration
origins = [
    "http://localhost:5173",  # React Frontend
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, tags=["Authentication"])
app.include_router(sales.router, tags=["Sales & Rentals"])
app.include_router(inventory.router, tags=["Inventory"])
app.include_router(admin.router, tags=["Admin"])

@app.get("/")
async def root():
    return {"message": "Welcome to the POS System API"}

