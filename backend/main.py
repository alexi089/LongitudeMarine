#!/usr/bin/env python3
"""
Longitude Marine Parts API
FastAPI backend for parts catalog
"""

from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import psycopg2
import psycopg2.extras
import stripe
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Database URL
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://localhost/longitude_marine")

# Stripe configuration
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")

# FastAPI app
app = FastAPI(
    title="Longitude Marine Parts API",
    description="Marine diesel parts catalog API",
    version="1.0.0"
)

# Admin routes
from admin_routes import router as admin_router
app.include_router(admin_router)

# CORS middleware (allow React frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================
# MODELS
# ============================================

class Brand(BaseModel):
    id: int
    name: str

class Part(BaseModel):
    id: int
    sku: Optional[str]
    name: str
    description: str
    brand_name: Optional[str]
    price: float
    quantity: int
    is_active: bool

class PartDetail(Part):
    cost: Optional[float]
    brand_id: Optional[int]

class SearchResponse(BaseModel):
    parts: List[Part]
    total: int
    page: int
    page_size: int

class CartItem(BaseModel):
    part_number: str
    description: str
    quantity: int
    price: float

class CheckoutRequest(BaseModel):
    items: List[CartItem]
    customer_email: str
    customer_name: Optional[str] = None
    shipping_address: Optional[dict] = None

# ============================================
# DATABASE HELPERS
# ============================================

def get_db():
    """Get database connection"""
    conn = psycopg2.connect(DATABASE_URL)
    conn.cursor_factory = psycopg2.extras.RealDictCursor
    return conn

# ============================================
# API ENDPOINTS
# ============================================

@app.get("/")
def root():
    """API root"""
    return {
        "message": "Longitude Marine Parts API",
        "version": "1.0.0",
        "endpoints": {
            "parts": "/api/parts",
            "search": "/api/parts/search",
            "brands": "/api/brands"
        }
    }

@app.get("/api/brands", response_model=List[Brand])
def get_brands():
    """Get all brands"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name FROM brands ORDER BY name")
    brands = [{"id": row["id"], "name": row["name"]} for row in cursor.fetchall()]
    conn.close()
    return brands

@app.get("/api/parts", response_model=SearchResponse)
def get_parts(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    brand_id: Optional[int] = None,
    in_stock: Optional[bool] = None
):
    """Get parts with pagination"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Build query
    where_clauses = ["is_active = TRUE"]
    params = []

    if brand_id:
        where_clauses.append("brand_id = %s")
        params.append(brand_id)

    if in_stock:
        where_clauses.append("quantity > 0")

    where_sql = " AND ".join(where_clauses)

    # Get total count
    cursor.execute(f"SELECT COUNT(*) as count FROM parts WHERE {where_sql}", params)
    total = cursor.fetchone()["count"]

    # Get paginated results
    offset = (page - 1) * page_size
    query = f"""
        SELECT
            p.id, p.sku, p.name, p.description, p.price, p.quantity, p.is_active,
            b.name as brand_name
        FROM parts p
        LEFT JOIN brands b ON p.brand_id = b.id
        WHERE {where_sql}
        ORDER BY p.id
        LIMIT %s OFFSET %s
    """
    params.extend([page_size, offset])
    cursor.execute(query, params)
    
    parts = []
    for row in cursor.fetchall():
        parts.append({
            "id": row["id"],
            "sku": row["sku"],
            "name": row["name"],
            "description": row["description"],
            "brand_name": row["brand_name"],
            "price": row["price"],
            "quantity": row["quantity"],
            "is_active": bool(row["is_active"])
        })
    
    conn.close()
    
    return {
        "parts": parts,
        "total": total,
        "page": page,
        "page_size": page_size
    }

@app.get("/api/parts/search", response_model=SearchResponse)
def search_parts(
    q: str = Query(..., min_length=1),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    brand_id: Optional[int] = None
):
    """Search parts by keyword"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Build search query
    where_clauses = [
        "is_active = TRUE",
        "(p.name ILIKE %s OR p.description ILIKE %s OR p.sku ILIKE %s)"
    ]
    search_term = f"%{q}%"
    params = [search_term, search_term, search_term]

    if brand_id:
        where_clauses.append("brand_id = %s")
        params.append(brand_id)

    where_sql = " AND ".join(where_clauses)

    # Get total count
    cursor.execute(f"SELECT COUNT(*) as count FROM parts p WHERE {where_sql}", params)
    total = cursor.fetchone()["count"]

    # Get results
    offset = (page - 1) * page_size
    query = f"""
        SELECT
            p.id, p.sku, p.name, p.description, p.price, p.quantity, p.is_active,
            b.name as brand_name
        FROM parts p
        LEFT JOIN brands b ON p.brand_id = b.id
        WHERE {where_sql}
        ORDER BY p.id
        LIMIT %s OFFSET %s
    """
    params.extend([page_size, offset])
    cursor.execute(query, params)
    
    parts = []
    for row in cursor.fetchall():
        parts.append({
            "id": row["id"],
            "sku": row["sku"],
            "name": row["name"],
            "description": row["description"],
            "brand_name": row["brand_name"],
            "price": row["price"],
            "quantity": row["quantity"],
            "is_active": bool(row["is_active"])
        })
    
    conn.close()
    
    return {
        "parts": parts,
        "total": total,
        "page": page,
        "page_size": page_size
    }

@app.get("/api/parts/{part_id}", response_model=PartDetail)
def get_part(part_id: int):
    """Get single part by ID"""
    conn = get_db()
    cursor = conn.cursor()
    
    query = """
        SELECT 
            p.id, p.sku, p.name, p.description, p.price, p.cost, p.quantity, 
            p.is_active, p.brand_id,
            b.name as brand_name
        FROM parts p
        LEFT JOIN brands b ON p.brand_id = b.id
        WHERE p.id = %s
    """
    cursor.execute(query, (part_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Part not found")
    
    return {
        "id": row["id"],
        "sku": row["sku"],
        "name": row["name"],
        "description": row["description"],
        "brand_name": row["brand_name"],
        "brand_id": row["brand_id"],
        "price": row["price"],
        "cost": row["cost"],
        "quantity": row["quantity"],
        "is_active": bool(row["is_active"])
    }

# ============================================
# STATS ENDPOINT
# ============================================

@app.get("/api/stats")
def get_stats():
    """Get database statistics"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) as total FROM parts WHERE is_active = TRUE")
    total_parts = cursor.fetchone()["total"]

    cursor.execute("SELECT COUNT(*) as in_stock FROM parts WHERE is_active = TRUE AND quantity > 0")
    in_stock = cursor.fetchone()["in_stock"]

    cursor.execute("SELECT COUNT(*) as brands FROM brands")
    brands_count = cursor.fetchone()["brands"]
    
    conn.close()
    
    return {
        "total_parts": total_parts,
        "in_stock": in_stock,
        "out_of_stock": total_parts - in_stock,
        "brands": brands_count
    }

# ============================================
# STRIPE CHECKOUT ENDPOINTS
# ============================================

@app.get("/api/config")
def get_config():
    """Get publishable Stripe key for frontend"""
    return {
        "publishableKey": os.getenv("STRIPE_PUBLISHABLE_KEY")
    }

@app.post("/api/create-payment-intent")
async def create_payment_intent(checkout_request: CheckoutRequest):
    """Create a Stripe Payment Intent"""
    try:
        # Calculate total amount in cents
        total_amount = sum(item.price * item.quantity for item in checkout_request.items)
        amount_cents = int(total_amount * 100)
        
        # Validate stock levels
        conn = get_db()
        cursor = conn.cursor()
        
        for item in checkout_request.items:
            cursor.execute(
                "SELECT quantity FROM parts WHERE sku = %s",
                (item.part_number,)
            )
            row = cursor.fetchone()
            
            if not row:
                conn.close()
                raise HTTPException(
                    status_code=400,
                    detail=f"Part {item.part_number} not found"
                )
            
            if row["quantity"] < item.quantity:
                conn.close()
                raise HTTPException(
                    status_code=400,
                    detail=f"Insufficient stock for {item.part_number}. Only {row['quantity']} available."
                )
        
        conn.close()
        
        # Create Payment Intent
        intent = stripe.PaymentIntent.create(
            amount=amount_cents,
            currency="usd",
            metadata={
                "customer_email": checkout_request.customer_email,
                "customer_name": checkout_request.customer_name or "N/A",
                "items": str([{
                    "part": item.part_number,
                    "qty": item.quantity,
                    "price": item.price
                } for item in checkout_request.items])
            }
        )
        
        return {
            "clientSecret": intent.client_secret,
            "amount": total_amount
        }
        
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/webhook")
async def stripe_webhook(request: dict):
    """Handle Stripe webhooks (payment confirmation, etc.)"""
    # TODO: Implement webhook signature verification
    # TODO: Update inventory on successful payment
    # TODO: Send order confirmation email
    return {"received": True}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
