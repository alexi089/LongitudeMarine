#!/usr/bin/env python3
"""
Longitude Marine Admin API
Protected endpoints for inventory management
"""

import jwt
import os
import time
import psycopg2
from fastapi import APIRouter, Depends, HTTPException, Header, Query
from pydantic import BaseModel, validator
from typing import Optional, List

# ============================================
# AUTH HELPERS
# ============================================

JWT_ALGORITHM = "HS256"
JWT_EXPIRY_SECONDS = 86400  # 24 hours


def get_jwt_secret():
    return os.getenv("JWT_SECRET", os.getenv("ADMIN_PASSWORD", "changeme") + "_jwt_salt")


def create_token() -> str:
    payload = {
        "sub": "admin",
        "iat": int(time.time()),
        "exp": int(time.time()) + JWT_EXPIRY_SECONDS
    }
    return jwt.encode(payload, get_jwt_secret(), algorithm=JWT_ALGORITHM)


def require_admin(authorization: Optional[str] = Header(None)):
    """FastAPI dependency - validates Bearer JWT token"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Authorization required")
    token = authorization[7:]
    try:
        jwt.decode(token, get_jwt_secret(), algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


# ============================================
# PYDANTIC MODELS
# ============================================

class LoginRequest(BaseModel):
    password: str


class PartCreate(BaseModel):
    sku: Optional[str] = None
    name: str
    description: Optional[str] = None
    brand_id: Optional[int] = None
    price: float
    cost: Optional[float] = None
    quantity: int = 0
    min_quantity: int = 0
    is_active: bool = True

    @validator('price')
    def price_must_be_positive(cls, v):
        if v < 0:
            raise ValueError('Price must be >= 0')
        return v


class PartUpdate(BaseModel):
    sku: Optional[str] = None
    name: Optional[str] = None
    description: Optional[str] = None
    brand_id: Optional[int] = None
    price: Optional[float] = None
    cost: Optional[float] = None
    quantity: Optional[int] = None
    min_quantity: Optional[int] = None
    is_active: Optional[bool] = None

    @validator('price')
    def price_must_be_positive(cls, v):
        if v is not None and v < 0:
            raise ValueError('Price must be >= 0')
        return v


# ============================================
# ROUTER
# ============================================

router = APIRouter(prefix="/api/admin")


# ============================================
# AUTH ENDPOINTS (no auth required)
# ============================================

@router.post("/login")
def admin_login(request: LoginRequest):
    """Validate admin password and return JWT token"""
    admin_password = os.getenv("ADMIN_PASSWORD")
    if not admin_password or request.password != admin_password:
        raise HTTPException(status_code=401, detail="Invalid password")
    return {"token": create_token()}


@router.get("/verify")
def admin_verify(authorization: str = Depends(require_admin)):
    """Verify JWT token is valid"""
    return {"valid": True}


# ============================================
# PARTS ENDPOINTS (auth required)
# ============================================

@router.get("/parts")
def admin_get_parts(
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    search: Optional[str] = None,
    brand_id: Optional[int] = None,
    show_inactive: bool = True,
    _=Depends(require_admin)
):
    """Get all parts including inactive ones, with full detail"""
    from main import get_db

    conn = get_db()
    cursor = conn.cursor()

    where_clauses = []
    params = []

    if not show_inactive:
        where_clauses.append("p.is_active = TRUE")

    if search:
        where_clauses.append("(p.name ILIKE %s OR p.description ILIKE %s OR p.sku ILIKE %s)")
        term = f"%{search}%"
        params.extend([term, term, term])

    if brand_id:
        where_clauses.append("p.brand_id = %s")
        params.append(brand_id)

    where_sql = ("WHERE " + " AND ".join(where_clauses)) if where_clauses else ""

    cursor.execute(f"SELECT COUNT(*) as count FROM parts p {where_sql}", params)
    total = cursor.fetchone()["count"]

    offset = (page - 1) * page_size
    query = f"""
        SELECT
            p.id, p.sku, p.name, p.description, p.price, p.cost,
            p.quantity, p.min_quantity, p.is_active,
            p.brand_id, b.name as brand_name
        FROM parts p
        LEFT JOIN brands b ON p.brand_id = b.id
        {where_sql}
        ORDER BY p.id
        LIMIT %s OFFSET %s
    """
    cursor.execute(query, params + [page_size, offset])

    parts = []
    for row in cursor.fetchall():
        parts.append({
            "id": row["id"],
            "sku": row["sku"],
            "name": row["name"],
            "description": row["description"],
            "brand_name": row["brand_name"],
            "brand_id": row["brand_id"],
            "price": float(row["price"]) if row["price"] is not None else None,
            "cost": float(row["cost"]) if row["cost"] is not None else None,
            "quantity": row["quantity"],
            "min_quantity": row["min_quantity"],
            "is_active": bool(row["is_active"])
        })

    conn.close()
    return {"parts": parts, "total": total, "page": page, "page_size": page_size}


@router.get("/parts/{part_id}")
def admin_get_part(part_id: int, _=Depends(require_admin)):
    """Get single part with full detail"""
    from main import get_db

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT p.id, p.sku, p.name, p.description, p.price, p.cost,
               p.quantity, p.min_quantity, p.is_active, p.brand_id,
               b.name as brand_name
        FROM parts p
        LEFT JOIN brands b ON p.brand_id = b.id
        WHERE p.id = %s
    """, (part_id,))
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
        "price": float(row["price"]) if row["price"] is not None else None,
        "cost": float(row["cost"]) if row["cost"] is not None else None,
        "quantity": row["quantity"],
        "min_quantity": row["min_quantity"],
        "is_active": bool(row["is_active"])
    }


@router.post("/parts", status_code=201)
def admin_create_part(part: PartCreate, _=Depends(require_admin)):
    """Create a new part"""
    from main import get_db

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO parts (sku, name, description, brand_id, price, cost, quantity, min_quantity, is_active)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING id
    """, (
        part.sku, part.name, part.description, part.brand_id,
        part.price, part.cost, part.quantity, part.min_quantity, part.is_active
    ))
    new_id = cursor.fetchone()["id"]
    conn.commit()
    conn.close()
    return {"id": new_id, "message": "Part created"}


@router.put("/parts/{part_id}")
def admin_update_part(part_id: int, part: PartUpdate, _=Depends(require_admin)):
    """Update part fields - only updates provided fields"""
    from main import get_db

    updates = {k: v for k, v in part.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    set_clauses = [f"{k} = %s" for k in updates.keys()]
    set_clauses.append("updated_at = CURRENT_TIMESTAMP")
    params = list(updates.values()) + [part_id]

    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            f"UPDATE parts SET {', '.join(set_clauses)} WHERE id = %s",
            params
        )
        if cursor.rowcount == 0:
            conn.close()
            raise HTTPException(status_code=404, detail="Part not found")
        conn.commit()
    except psycopg2.errors.UniqueViolation:
        conn.rollback()
        conn.close()
        raise HTTPException(status_code=409, detail="SKU already exists on another part")
    finally:
        conn.close()
    return {"id": part_id, "message": "Part updated"}


@router.patch("/parts/{part_id}/toggle")
def admin_toggle_part(part_id: int, _=Depends(require_admin)):
    """Toggle is_active for a part"""
    from main import get_db

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE parts SET is_active = NOT is_active, updated_at = CURRENT_TIMESTAMP WHERE id = %s RETURNING is_active",
        (part_id,)
    )
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Part not found")
    conn.commit()
    conn.close()
    return {"id": part_id, "is_active": bool(row["is_active"])}


# ============================================
# ORDERS ENDPOINTS (auth required)
# ============================================

class OrderStatusUpdate(BaseModel):
    status: str


@router.get("/orders")
def admin_get_orders(
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    status: Optional[str] = None,
    _=Depends(require_admin)
):
    """List all orders with pagination"""
    from main import get_db

    conn = get_db()
    cursor = conn.cursor()

    where_clauses = []
    params = []
    if status:
        where_clauses.append("status = %s")
        params.append(status)

    where_sql = ("WHERE " + " AND ".join(where_clauses)) if where_clauses else ""

    cursor.execute(f"SELECT COUNT(*) as count FROM orders {where_sql}", params)
    total = cursor.fetchone()["count"]

    offset = (page - 1) * page_size
    cursor.execute(f"""
        SELECT id, stripe_payment_intent_id, customer_email, customer_name,
               amount_cents, status, created_at
        FROM orders {where_sql}
        ORDER BY created_at DESC
        LIMIT %s OFFSET %s
    """, params + [page_size, offset])

    orders = []
    for row in cursor.fetchall():
        orders.append({
            "id": row["id"],
            "stripe_payment_intent_id": row["stripe_payment_intent_id"],
            "customer_email": row["customer_email"],
            "customer_name": row["customer_name"],
            "amount": row["amount_cents"] / 100,
            "status": row["status"],
            "created_at": row["created_at"].isoformat()
        })

    conn.close()
    return {"orders": orders, "total": total, "page": page, "page_size": page_size}


@router.get("/orders/{order_id}")
def admin_get_order(order_id: int, _=Depends(require_admin)):
    """Get single order with line items"""
    from main import get_db

    conn = get_db()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM orders WHERE id = %s", (order_id,))
    order = cursor.fetchone()
    if not order:
        conn.close()
        raise HTTPException(status_code=404, detail="Order not found")

    cursor.execute("SELECT * FROM order_items WHERE order_id = %s", (order_id,))
    items = cursor.fetchall()
    conn.close()

    return {
        "id": order["id"],
        "stripe_payment_intent_id": order["stripe_payment_intent_id"],
        "customer_email": order["customer_email"],
        "customer_name": order["customer_name"],
        "amount": order["amount_cents"] / 100,
        "status": order["status"],
        "created_at": order["created_at"].isoformat(),
        "items": [
            {
                "part_sku": i["part_sku"],
                "description": i["description"],
                "quantity": i["quantity"],
                "unit_price": i["unit_price_cents"] / 100
            }
            for i in items
        ]
    }


@router.patch("/orders/{order_id}/status")
def admin_update_order_status(order_id: int, body: OrderStatusUpdate, _=Depends(require_admin)):
    """Update order status"""
    from main import get_db

    valid_statuses = ['paid', 'shipped', 'completed', 'cancelled']
    if body.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Status must be one of: {valid_statuses}")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "UPDATE orders SET status = %s, updated_at = CURRENT_TIMESTAMP WHERE id = %s",
        (body.status, order_id)
    )
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Order not found")
    conn.commit()
    conn.close()
    return {"id": order_id, "status": body.status}


# ============================================
# BRANDS ENDPOINT (auth required)
# ============================================

@router.get("/brands")
def admin_get_brands(_=Depends(require_admin)):
    """Get all brands for dropdown"""
    from main import get_db

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name FROM brands ORDER BY name")
    brands = [{"id": row["id"], "name": row["name"]} for row in cursor.fetchall()]
    conn.close()
    return brands
