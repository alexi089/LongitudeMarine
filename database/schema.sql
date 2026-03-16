-- Longitude Marine Parts Database Schema
-- Database: PostgreSQL (SQLite compatible for dev)
-- Created: 2026-03-15

-- ============================================
-- TABLES
-- ============================================

-- Brands/Manufacturers
CREATE TABLE IF NOT EXISTS brands (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    logo_url VARCHAR(255),
    website VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Parts Categories
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    parent_id INTEGER,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id)
);

-- Parts Inventory
CREATE TABLE IF NOT EXISTS parts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sku VARCHAR(100) UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    brand_id INTEGER,
    category_id INTEGER,
    price DECIMAL(10, 2) NOT NULL,
    cost DECIMAL(10, 2),
    quantity INTEGER DEFAULT 0,
    min_quantity INTEGER DEFAULT 0,
    unit VARCHAR(50) DEFAULT 'ea',
    weight DECIMAL(10, 2),
    dimensions VARCHAR(100),
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (brand_id) REFERENCES brands(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- Part Images (multiple images per part)
CREATE TABLE IF NOT EXISTS part_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    part_id INTEGER NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    alt_text VARCHAR(255),
    is_primary BOOLEAN DEFAULT FALSE,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (part_id) REFERENCES parts(id) ON DELETE CASCADE
);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_parts_sku ON parts(sku);
CREATE INDEX IF NOT EXISTS idx_parts_brand ON parts(brand_id);
CREATE INDEX IF NOT EXISTS idx_parts_category ON parts(category_id);
CREATE INDEX IF NOT EXISTS idx_parts_active ON parts(is_active);
CREATE INDEX IF NOT EXISTS idx_parts_search ON parts(name, description);

-- ============================================
-- SEED DATA - Brands
-- ============================================

INSERT INTO brands (name) VALUES 
    ('Yanmar'),
    ('Westerbeke'),
    ('Kohler'),
    ('Volvo Penta'),
    ('Cummins/Onan'),
    ('Racor'),
    ('Universal'),
    ('Perkins'),
    ('Other')
ON CONFLICT(name) DO NOTHING;

-- ============================================
-- SEED DATA - Categories
-- ============================================

INSERT INTO categories (name, slug) VALUES 
    ('Gaskets & Seals', 'gaskets-seals'),
    ('Filters', 'filters'),
    ('Pumps', 'pumps'),
    ('Electrical', 'electrical'),
    ('Belts & Hoses', 'belts-hoses'),
    ('Engine Parts', 'engine-parts'),
    ('Cooling System', 'cooling-system'),
    ('Fuel System', 'fuel-system'),
    ('Exhaust System', 'exhaust-system'),
    ('Other Parts', 'other-parts')
ON CONFLICT(slug) DO NOTHING;
