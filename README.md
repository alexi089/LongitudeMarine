# 🚢 Longitude Marine - Full Stack Parts Catalog

**Marine diesel parts and service - Saint Clair Shores, Michigan**

---

## 📂 Project Structure

```
longitude-marine/
├── backend/                    # FastAPI REST API
│   ├── main.py                # API server + customer endpoints
│   ├── admin_routes.py        # Admin API (JWT protected)
│   ├── setup_db.py            # Database setup & CSV import script
│   └── requirements.txt       # Python dependencies
│
├── frontend/                   # React application
│   ├── src/
│   │   ├── App.js            # Main routing & customer catalog
│   │   ├── admin/            # Admin dashboard components
│   │   └── ...               # Cart, Checkout, OrderConfirmation
│   ├── public/               # Static assets
│   └── package.json          # Node dependencies
│
├── database/                   # Database schema
│   └── schema.sql            # PostgreSQL schema
│
├── analysis/                   # Competitive analysis
│   └── competitor-analysis.md
│
└── archive/                    # Old docs & references
```

---

## 🚀 Running the Application

### **Prerequisites**
- PostgreSQL running locally (`brew services start postgresql@16`)
- Database created: `createdb longitude_marine`

### **First-time setup**
```bash
cd backend
pip3 install -r requirements.txt
python3 setup_db.py  # Creates tables and imports CSV inventory
```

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
- Store: http://localhost:3000
- Admin: http://localhost:3000/admin
- API Docs: http://localhost:8000/docs

---

## ✅ Current Features

### **Customer Frontend (React)**
- ✅ Live search with instant filtering
- ✅ Brand filtering (Yanmar, Westerbeke, Kohler, etc.)
- ✅ Real-time stock indicators
- ✅ Shopping cart with stock validation
- ✅ Stripe checkout (test mode)
- ✅ Order confirmation page
- ✅ Mobile responsive

### **Admin Dashboard**
- ✅ Password-protected login (JWT, 24hr sessions)
- ✅ Full inventory table (all 1,900+ parts including inactive)
- ✅ Search and brand filter
- ✅ Edit any part (price, cost, quantity, description, etc.)
- ✅ Add new parts
- ✅ Activate/deactivate parts
- ✅ Paginated (25 per page)

### **Backend (FastAPI)**
- ✅ Customer API: search, filter, paginate, stats
- ✅ Admin API: full CRUD, JWT auth
- ✅ Stripe payment intent creation with stock validation
- ✅ CORS configured

### **Database (PostgreSQL)**
- ✅ 1,900+ parts
- ✅ 9 brands
- ✅ Schema: parts, brands, categories, part_images

---

## 🔐 Environment Variables

Create `backend/.env`:
```
DATABASE_URL=postgresql://localhost/longitude_marine
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
ADMIN_PASSWORD=your_admin_password
JWT_SECRET=your_jwt_secret
```

Create `frontend/.env`:
```
REACT_APP_API_URL=http://localhost:8000
```

---

## 📝 Data Source

**Inventory CSV:** `~/Desktop/Longitude Marine/LONGITUDE MARINE INC_Product_Service List.csv`

**To reload database from CSV:**
```bash
cd backend
python3 setup_db.py
```

---

## 📊 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 (Create React App), Vanilla CSS |
| Backend | Python 3.9+, FastAPI, Uvicorn |
| Database | PostgreSQL 16 |
| Auth | JWT (PyJWT, HS256, 24hr expiry) |
| Payments | Stripe (Payment Intents) |

---

## 🚀 Deployment

- **Frontend** → Vercel or Netlify (`npm run build`)
- **Backend** → Railway or Render
- **Database** → Railway PostgreSQL or AWS RDS
- **Subdomains** → `store.longitudemarine.com` / `api.longitudemarine.com`
- Switch `STRIPE_SECRET_KEY` to production key before launch

---

## 📞 Client Info

**Company:** Longitude Marine Inc.
**Location:** Saint Clair Shores, MI
**Phone:** (586) 601-8677
**Email:** info@longitudemarine.com
**Website:** longitudemarine.com

---

## 📅 Timeline

- **Started:** March 15, 2026
- **MVP:** March 15, 2026
- **PostgreSQL + Admin Dashboard:** March 16, 2026
- **Engineers:** Carmack 🚀 + Alex

---

**Built with precision. Ready to scale.** 🚢
