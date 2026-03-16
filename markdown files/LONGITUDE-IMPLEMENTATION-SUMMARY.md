# 🚢 Longitude Marine - "View More Parts" Button Implementation

**Date:** March 15, 2026  
**Engineer:** Carmack 🚀 + Alex  
**Status:** ✅ Ready for Implementation  
**Risk Level:** LOW (Non-destructive, easily reversible)

---

## 📋 What We're Building

Adding a **"View more parts"** button to the Parts page that links to `/pages/parts/store`, positioned ABOVE the existing "Contact Us For Parts" button.

---

## 🎯 Final Implementation Plan (Option B)

### Button Specifications

| Property | Value |
|----------|-------|
| **Text** | View more parts |
| **URL** | `/pages/parts/store` |
| **Position** | ABOVE "Contact Us For Parts" |
| **Style** | Primary (black background, white text) |
| **Theme** | Dawn |
| **Page** | `/pages/parts` |

---

## 📂 Files Created (Local Reference)

1. **`longitude-button-analysis.md`** - Initial analysis of current button structure
2. **`longitude-implementation-plan.md`** - Detailed step-by-step implementation guide
3. **`longitude-button-code-reference.html`** - Visual reference with expected HTML output
4. **`LONGITUDE-IMPLEMENTATION-SUMMARY.md`** - This file (executive summary)

**Location:** `/Users/openclaw/.openclaw/workspace/projects/`

---

## 🔍 Key Findings

### Current State
- **Theme:** Shopify Dawn
- **Section Type:** Rich Text (`rich-text.liquid`)
- **Current Button:** "Contact Us For Parts" → `/pages/contact`
- **Button Classes:** `button button--primary`

### Dawn Theme Insight
- Rich text sections support multiple button blocks
- Each button block can have TWO buttons (we're using ONE per block)
- Button order controlled by block sequence in theme customizer

### Parts Inventory Data
- **Location:** `~/Desktop/Longitude Marine/`
- **Products:** 500+ marine diesel parts (Yanmar, Westerbeke, Kohler, etc.)
- **Files:** CSV, XLSX, XLS formats
- **Ready for:** Future integration into `/pages/parts/store`

---

## 🛠️ Implementation Steps (Shopify Admin)

### Step 1: Create `/pages/parts/store` Page
1. **Online Store → Pages → Add page**
2. **Title:** "Parts Store" or "Store"
3. **URL handle:** `store` (becomes `/pages/store`)
4. **Content:** Placeholder text (will populate later with inventory)
5. **Save as DRAFT** (don't publish yet)

### Step 2: Add New Button to Parts Page
1. **Online Store → Themes → Customize**
2. Navigate to **Pages → Parts**
3. Click the **Rich Text** section (contains "Contact Us For Parts")
4. Click **Add block → Button**
5. Configure:
   - **Button label:** `View more parts`
   - **Button link:** `/pages/parts/store`
   - **Button style:** Primary (uncheck "Use secondary")
6. **DRAG** new button block **ABOVE** "Contact Us For Parts" block
7. Click **Save**

### Step 3: Preview & Test
1. Click **Preview** (DO NOT publish)
2. Navigate to `/pages/parts`
3. Verify button order, styling, and links
4. Test on mobile viewport
5. Only publish when satisfied

---

## ✅ Testing Checklist

- [ ] "View more parts" appears FIRST (top)
- [ ] "Contact Us For Parts" appears SECOND (bottom)
- [ ] Both buttons have matching black styling
- [ ] "View more parts" links to `/pages/parts/store`
- [ ] "Contact Us For Parts" links to `/pages/contact`
- [ ] Page `/pages/parts/store` exists
- [ ] Mobile responsive
- [ ] Animations work
- [ ] No broken links

---

## 📊 Expected Visual Result

```
┌─────────────────────────────────────┐
│  Parts Page Content & Description   │
│                                     │
│  ┌───────────────────────────────┐ │
│  │   View more parts       ← NEW  │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │  Contact Us For Parts   ← OLD  │ │
│  └───────────────────────────────┘ │
│                                     │
│  [Brand Logos]                      │
└─────────────────────────────────────┘
```

---

## 🔄 Rollback Plan

If something goes wrong:
1. Go to **Online Store → Themes → Customize**
2. Navigate to Parts page
3. Find the new "View more parts" button block
4. Click **trash icon** to delete
5. Save

**OR**

Restore previous theme version:
1. **Online Store → Themes**
2. Click **Theme actions → Duplicate** (if you made a backup)
3. Publish the backup

---

## 🚀 Next Steps (Future Work)

After button implementation:

1. **Build `/pages/parts/store`:**
   - Import parts inventory from `~/Desktop/Longitude Marine/` CSV files
   - Create Shopify product collection or custom app
   - Add search/filter functionality
   - Organize by brand (Yanmar, Kohler, Westerbeke, etc.)

2. **Optional Enhancements:**
   - SKU-based quick order
   - Real-time inventory sync
   - Category filters
   - Price display with customer login

---

## ⚠️ Critical Reminders

1. **NO LIVE EDITS** - Work in preview/draft mode only
2. **Create theme backup** before making changes
3. **Test thoroughly** before publishing
4. **Button order matters** - New button MUST be above existing
5. **URL must exist** - Create `/pages/parts/store` first

---

## 📞 Support

If you run into issues:
- Shopify Support: https://help.shopify.com
- Dawn Theme Docs: https://github.com/Shopify/dawn
- Local reference files: `/Users/openclaw/.openclaw/workspace/projects/`

---

## ✅ Ready to Implement?

**All planning complete.** You can now:
1. Open Shopify Admin
2. Follow the step-by-step guide
3. Implement the button
4. Preview and test
5. Publish when ready

**Estimated time:** 5-10 minutes  
**Complexity:** LOW  
**Reversibility:** HIGH (easily undoable)

---

**Built with precision by Carmack 🚀 + Alex**

*"Move fast, build quality, iterate intelligently."*
