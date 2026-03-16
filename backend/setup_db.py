#!/usr/bin/env python3
"""
Database setup and seeding script
Loads parts from CSV into SQLite database
"""

import sqlite3
import csv
import os
from pathlib import Path

# Paths
DB_PATH = Path(__file__).parent / "longitude_marine.db"
CSV_PATH = Path.home() / "Desktop/Longitude Marine/LONGITUDE MARINE INC_Product_Service List.csv"

def create_database():
    """Create database and tables"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Create tables
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS brands (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL UNIQUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS parts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sku TEXT UNIQUE,
            name TEXT NOT NULL,
            description TEXT,
            brand_id INTEGER,
            price REAL NOT NULL,
            cost REAL,
            quantity INTEGER DEFAULT 0,
            is_active BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (brand_id) REFERENCES brands(id)
        )
    """)
    
    # Create indexes
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_parts_sku ON parts(sku)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_parts_brand ON parts(brand_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_parts_active ON parts(is_active)")
    
    # Seed brands
    brands = ['Yanmar', 'Westerbeke', 'Kohler', 'Volvo Penta', 'Cummins/Onan', 'Racor', 'Universal', 'Perkins', 'Other']
    for brand in brands:
        cursor.execute("INSERT OR IGNORE INTO brands (name) VALUES (?)", (brand,))
    
    conn.commit()
    return conn

def extract_brand(description):
    """Extract brand from description"""
    desc_lower = description.lower()
    if 'yanmar' in desc_lower:
        return 'Yanmar'
    elif 'westerbeke' in desc_lower or 'universal/' in desc_lower:
        return 'Westerbeke'
    elif 'kohler' in desc_lower:
        return 'Kohler'
    elif 'volvo' in desc_lower or 'penta' in desc_lower:
        return 'Volvo Penta'
    elif 'cummins' in desc_lower or 'onan' in desc_lower:
        return 'Cummins/Onan'
    elif 'racor' in desc_lower:
        return 'Racor'
    elif 'perkins' in desc_lower:
        return 'Perkins'
    return 'Other'

def load_parts_from_csv(conn):
    """Load parts from CSV file"""
    cursor = conn.cursor()
    
    # Get brand IDs
    cursor.execute("SELECT id, name FROM brands")
    brand_map = {name: id for id, name in cursor.fetchall()}
    
    parts_loaded = 0
    
    with open(CSV_PATH, 'r', encoding='latin-1') as f:
        reader = csv.reader(f)
        # Skip headers
        for _ in range(4):
            next(reader)
        
        for row in reader:
            if len(row) < 4:
                continue
            
            try:
                name = row[0].strip()
                description = row[2].strip().replace('"', '')
                price = float(row[3].replace(',', '')) if row[3] else 0
                cost = float(row[4].replace(',', '')) if len(row) > 4 and row[4] else None
                quantity = int(float(row[5].replace(',', ''))) if len(row) > 5 and row[5] else 0
                sku = row[6].strip() if len(row) > 6 else None
                
                # Extract brand
                brand_name = extract_brand(description)
                brand_id = brand_map.get(brand_name)
                
                # Only insert valid parts
                if description and price > 0:
                    cursor.execute("""
                        INSERT INTO parts (sku, name, description, brand_id, price, cost, quantity)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                    """, (sku, name, description, brand_id, price, cost, max(0, quantity)))
                    parts_loaded += 1
            
            except Exception as e:
                print(f"Error processing row: {e}")
                continue
    
    conn.commit()
    return parts_loaded

def main():
    print("🚢 Longitude Marine - Database Setup")
    print("=" * 50)
    
    # Check if CSV exists
    if not CSV_PATH.exists():
        print(f"❌ CSV file not found: {CSV_PATH}")
        return
    
    # Remove existing DB to start fresh
    if DB_PATH.exists():
        os.remove(DB_PATH)
        print(f"🗑️  Removed existing database")
    
    # Create database
    print(f"📊 Creating database: {DB_PATH}")
    conn = create_database()
    
    # Load parts
    print(f"📦 Loading parts from CSV...")
    parts_count = load_parts_from_csv(conn)
    
    # Stats
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM parts")
    total_parts = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM parts WHERE quantity > 0")
    in_stock = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(DISTINCT brand_id) FROM parts")
    brands_count = cursor.fetchone()[0]
    
    conn.close()
    
    print("=" * 50)
    print(f"✅ Database setup complete!")
    print(f"   Total parts: {total_parts}")
    print(f"   In stock: {in_stock}")
    print(f"   Brands: {brands_count}")
    print(f"   Database: {DB_PATH}")

if __name__ == "__main__":
    main()
