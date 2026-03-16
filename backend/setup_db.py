#!/usr/bin/env python3
"""
Database setup and seeding script
Loads parts from CSV into PostgreSQL database
"""

import psycopg2
import psycopg2.extras
import csv
import os
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://localhost/longitude_marine")
CSV_PATH = Path.home() / "Desktop/Longitude Marine/LONGITUDE MARINE INC_Product_Service List.csv"

SCHEMA_PATH = Path(__file__).parent.parent / "database/schema.sql"


def get_conn():
    return psycopg2.connect(DATABASE_URL)


def create_database():
    """Create tables and seed reference data using schema.sql"""
    conn = get_conn()
    cursor = conn.cursor()
    with open(SCHEMA_PATH, "r") as f:
        cursor.execute(f.read())
    conn.commit()
    conn.close()
    print("✅ Schema applied")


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


def load_parts_from_csv():
    """Load parts from CSV file into PostgreSQL"""
    conn = get_conn()
    cursor = conn.cursor()

    cursor.execute("SELECT id, name FROM brands")
    brand_map = {name: id for id, name in cursor.fetchall()}

    parts_loaded = 0

    with open(CSV_PATH, 'r', encoding='latin-1') as f:
        reader = csv.reader(f)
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

                brand_name = extract_brand(description)
                brand_id = brand_map.get(brand_name)

                if description and price > 0:
                    cursor.execute("""
                        INSERT INTO parts (sku, name, description, brand_id, price, cost, quantity)
                        VALUES (%s, %s, %s, %s, %s, %s, %s)
                        ON CONFLICT (sku) DO NOTHING
                    """, (sku, name, description, brand_id, price, cost, max(0, quantity)))
                    parts_loaded += 1

            except Exception as e:
                print(f"Error processing row: {e}")
                continue

    conn.commit()
    conn.close()
    return parts_loaded


def main():
    print("🚢 Longitude Marine - Database Setup (PostgreSQL)")
    print("=" * 50)

    if not CSV_PATH.exists():
        print(f"❌ CSV file not found: {CSV_PATH}")
        return

    print(f"📊 Applying schema...")
    create_database()

    print(f"📦 Loading parts from CSV...")
    load_parts_from_csv()

    # Stats
    conn = get_conn()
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
    print(f"   Database: {DATABASE_URL}")


if __name__ == "__main__":
    main()
