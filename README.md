# 🚢 Longitude Marine - Full Stack Parts Catalog

**Marine diesel parts and service - Saint Clair Shores, Michigan**

---

## 📂 Project Structure

```
longitude-marine/
├── backend/                    # FastAPI REST API
│   ├── main.py                # API server
│   ├── setup_db.py            # Database setup script
│   ├── longitude_marine.db    # SQLite database (1,937 parts)
│   └── requirements.txt       # Python dependencies
│
├── frontend/                   # React application
│   ├── src/
│   │   ├── App.js            # Main React component
│   │   ├── App.css           # Styles
│   │   └── index.js          # Entry point
│   ├── public/               # Static assets
│   └── package.json          # Node dependencies
│
├── database/                   # Database schema
│   └── schema.sql            # PostgreSQL/SQLite schema
│
├── analysis/                   # Competitive analysis
│   └── competitor-analysis.md # Market research
│
├── shopify-deployment/         # Shopify integration files
│   └── ...                    # Button configs, deployment guides
│
└── archive/                    # Old docs & references
    ├── docs/                  # Planning documents
    └── reference/             # Dawn theme reference
```

---

## 🚀 Running the Application

### **Backend (Port 8000)**
```bash
cd backend
python3 -m uvicorn main:app --reload --port 8000
```

### **Frontend (Port 3000)**
```bash
cd frontend
npm start
```

**Access:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

---

## ✅ Current Features

### **Frontend (React)**
- ✅ Live search (instant filtering)
- ✅ Brand filtering (Yanmar, Westerbeke, Kohler, etc.)
- ✅ Real-time stock indicators (In Stock/Low Stock/Out of Stock)
- ✅ Mobile responsive design
- ✅ Contact buttons with phone integration
- ✅ Modern, clean UI

### **Backend (FastAPI)**
- ✅ REST API with pagination
- ✅ Search endpoint (`/api/parts/search`)
- ✅ Brand filtering (`/api/brands`)
- ✅ Stats endpoint (`/api/stats`)
- ✅ CORS enabled for frontend
- ✅ Fast SQL queries

### **Database (SQLite)**
- ✅ 1,937 parts loaded from CSV
- ✅ 1,152 in stock
- ✅ 9 brands
- ✅ Proper schema with relationships

---

## 🎯 Current Status

**Phase:** Working MVP - Full-stack prototype complete

**What Works:**
- Search, filter, and browse 1,900+ parts
- See real-time stock availability
- Contact for any part
- Fast, responsive experience

**What's Next:** See competitive analysis for roadmap

---

## 📊 Tech Stack

### **Frontend**
- React 18 (Create React App)
- Vanilla CSS (no framework overhead)
- Fetch API for backend calls

### **Backend**
- Python 3.9+
- FastAPI (async REST framework)
- SQLite (development) → PostgreSQL (production)
- Uvicorn (ASGI server)

### **Development**
- Hot reload on both frontend & backend
- Simple setup, no Docker required (for now)
- Easy to iterate and test

---

## 📝 Data Source

**Inventory CSV:** `~/Desktop/Longitude Marine/LONGITUDE MARINE INC_Product_Service List.csv`

**Contains:**
- 2,000+ marine diesel parts
- SKUs, descriptions, prices
- Quantity on hand
- Brand information

**To Reload Database:**
```bash
cd backend
python3 setup_db.py
```

---

## 📞 Client Info

**Company:** Longitude Marine Inc.  
**Location:** Saint Clair Shores, MI  
**Phone:** (586) 601-8677  
**Email:** info@longitudemarine.com

**Specialties:**
- Marine diesel parts (Yanmar, Westerbeke, Kohler, Volvo Penta, Cummins/Onan, Racor)
- Service & repair
- Local expertise with online convenience

---

## 🔍 Competitive Analysis

See `analysis/competitor-analysis.md` for full breakdown.

**Key Findings:**
- ✅ We have better search & UX than competitors
- ✅ We show stock status (competitors don't!)
- ✅ Faster & cleaner than competition
- ❌ Missing: Shopping cart, images, checkout (next priorities)

---

## 🛠️ Development Notes

### **Adding New Features**
- Backend: Add endpoints in `backend/main.py`
- Frontend: Add components in `frontend/src/`
- Database: Modify schema in `database/schema.sql`

### **Deployment Prep**
- Backend: Deploy to Railway, Render, or AWS
- Database: Migrate to PostgreSQL
- Frontend: Build with `npm run build` → serve via CDN or Vercel

---

## 📅 Timeline

- **Started:** March 15, 2026
- **MVP Completed:** March 15, 2026 (~1 hour)
- **Engineers:** Carmack 🚀 + Alex

---

**Built with precision. Ready to scale.** 🚢

*"Move fast, build quality, iterate intelligently."*
