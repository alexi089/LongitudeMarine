#!/usr/bin/env python3
"""
Longitude Marine Parts API
FastAPI backend for parts catalog
"""

from fastapi import FastAPI, Query, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import psycopg2
import psycopg2.extras
import stripe
import os
import json
import logging
from dotenv import load_dotenv

logger = logging.getLogger("longitude_marine")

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
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")],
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

@app.get("/health")
def health():
    return {"status": "ok"}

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
            receipt_email=checkout_request.customer_email or None,
            metadata={
                "customer_email": checkout_request.customer_email,
                "customer_name": checkout_request.customer_name or "N/A",
                "items": json.dumps([{
                    "part": item.part_number,
                    "desc": item.description,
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
async def stripe_webhook(request: Request):
    """Handle Stripe webhooks — signature verified, creates order, deducts inventory"""
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    webhook_secret = os.getenv("STRIPE_WEBHOOK_SECRET")

    if not webhook_secret:
        logger.error("STRIPE_WEBHOOK_SECRET not configured")
        raise HTTPException(status_code=500, detail="Webhook not configured")

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, webhook_secret)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")

    if event["type"] == "payment_intent.succeeded":
        pi = event["data"]["object"]
        pi_id = pi["id"]
        amount_cents = pi["amount"]
        metadata = pi.get("metadata", {})
        customer_email = metadata.get("customer_email", "")
        customer_name = metadata.get("customer_name", "")

        try:
            items = json.loads(metadata.get("items", "[]"))
        except Exception:
            items = []
            logger.error(f"Failed to parse items metadata for PI {pi_id}")

        conn = get_db()
        cursor = conn.cursor()
        try:
            cursor.execute("""
                INSERT INTO orders (stripe_payment_intent_id, customer_email, customer_name, amount_cents, status)
                VALUES (%s, %s, %s, %s, 'paid')
                RETURNING id
            """, (pi_id, customer_email, customer_name, amount_cents))
            order_id = cursor.fetchone()["id"]

            for item in items:
                sku = item.get("part", "")
                desc = item.get("desc", sku)
                qty = int(item.get("qty", 0))
                price_cents = int(float(item.get("price", 0)) * 100)
                cursor.execute("""
                    INSERT INTO order_items (order_id, part_sku, description, quantity, unit_price_cents)
                    VALUES (%s, %s, %s, %s, %s)
                """, (order_id, sku, desc, qty, price_cents))
                cursor.execute("""
                    UPDATE parts SET quantity = GREATEST(quantity - %s, 0),
                                     updated_at = CURRENT_TIMESTAMP
                    WHERE sku = %s
                """, (qty, sku))

            conn.commit()
            logger.info(f"Order {order_id} created for PI {pi_id}")

        except psycopg2.errors.UniqueViolation:
            conn.rollback()
            logger.info(f"Duplicate webhook for PI {pi_id}, ignoring")
        except Exception as e:
            conn.rollback()
            logger.error(f"Webhook error: {e}")
            raise HTTPException(status_code=500, detail="Internal error")
        finally:
            conn.close()

    return {"received": True}


@app.get("/api/order-status/{payment_intent_id}")
def get_order_status(payment_intent_id: str):
    """Check if an order exists for a given Stripe Payment Intent ID"""
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, status, created_at FROM orders WHERE stripe_payment_intent_id = %s",
        (payment_intent_id,)
    )
    row = cursor.fetchone()
    conn.close()
    if not row:
        return {"found": False}
    return {"found": True, "order_id": row["id"], "status": row["status"]}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
