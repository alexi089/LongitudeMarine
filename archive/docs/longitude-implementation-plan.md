# Longitude Marine - "View More Parts" Button Implementation Plan

## ✅ OPTION B: Add Separate Button Block (ABOVE Contact Us For Parts)

---

## Current State Analysis

### Parts Inventory Data
- **Location**: `~/Desktop/Longitude Marine/`
- **Files**:
  - Product Service List (CSV/XLSX) - ~500+ items
  - SKUs, descriptions, prices, quantities
  - Primarily Yanmar, Westerbeke, Kohler parts

### Current Page Structure
- **URL**: `/pages/parts`
- **Template**: Dawn theme - `page.json`
- **Section ID**: `template--16920246485079__rich_text_EJjTkN`
- **Current Button**: "Contact Us For Parts" → `/pages/contact`

---

## Implementation Steps

### Step 1: Create `/pages/parts/store` Page (if it doesn't exist)
**Note**: This page will eventually display the parts inventory. For now, we'll create a placeholder.

**Action in Shopify Admin**:
1. Go to: **Online Store → Pages**
2. Click: **Add page**
3. Set **Title**: `Store` or `Parts Store`
4. Set **URL handle**: `store` (so it becomes `/pages/store`)
5. Add placeholder content:
   ```
   # Online Parts Store
   
   Browse our complete inventory of marine diesel parts.
   
   [Parts inventory will be displayed here]
   ```
6. **DO NOT PUBLISH YET** - Save as draft

### Step 2: Add New Button Block to Parts Page

**Action in Shopify Admin**:
1. Go to: **Online Store → Themes → Customize**
2. Navigate to: **Pages → Parts** (`/pages/parts`)
3. Locate the **Rich Text** section (the one with "Contact Us For Parts" button)
4. Click **Add block** within that section
5. Select: **Button**
6. Configure the NEW button:
   - **Button label**: `View more parts`
   - **Button link**: `/pages/parts/store`
   - **Button style**: Primary (unchecked "Use secondary button style")
7. **IMPORTANT**: Drag this new button block ABOVE the existing "Contact Us For Parts" button block
8. Click **Save** (but DO NOT publish)

### Step 3: Preview & Test

**Before publishing**:
1. Click **Preview** in the theme customizer
2. Navigate to `/pages/parts`
3. Verify:
   - ✅ "View more parts" button appears FIRST
   - ✅ "Contact Us For Parts" button appears SECOND
   - ✅ Both buttons have same black styling
   - ✅ "View more parts" links to `/pages/parts/store`
   - ✅ "Contact Us For Parts" links to `/pages/contact`

### Step 4: Visual Check

**Screenshot comparison**:
- Current: [Single button: "Contact Us For Parts"]
- New: [Two buttons: "View more parts" then "Contact Us For Parts"]

---

## Expected Result

### Visual Layout (Parts Page)
```
┌──────────────────────────────────────────┐
│                                          │
│  Parts Header & Description Text         │
│                                          │
│  ┌────────────────────────────────┐     │
│  │    View more parts             │  ← NEW BUTTON (links to /pages/parts/store)
│  └────────────────────────────────┘     │
│                                          │
│  ┌────────────────────────────────┐     │
│  │  Contact Us For Parts          │  ← EXISTING BUTTON (links to /pages/contact)
│  └────────────────────────────────┘     │
│                                          │
│  [Brand Logos: Yanmar, Kohler, etc.]    │
│                                          │
└──────────────────────────────────────────┘
```

---

## Code Reference (Dawn Theme Structure)

### Rich Text Section Block Configuration (JSON)
```json
{
  "type": "button",
  "settings": {
    "button_label": "View more parts",
    "button_link": "/pages/parts/store",
    "button_style_secondary": false,
    "button_label_2": "",
    "button_link_2": "",
    "button_style_secondary_2": false
  }
}
```

### Rendered HTML Output
```html
<div class="rich-text__buttons scroll-trigger animate--slide-in" data-cascade="" style="--animation-order: 1;">
  <a href="/pages/parts/store" class="button button--primary">View more parts</a>
</div>

<div class="rich-text__buttons scroll-trigger animate--slide-in" data-cascade="" style="--animation-order: 2;">
  <a href="/pages/contact" class="button button--primary">Contact Us For Parts</a>
</div>
```

---

## Testing Checklist

- [ ] New button appears ABOVE "Contact Us For Parts"
- [ ] Button text is exactly: "View more parts"
- [ ] Button links to: `/pages/parts/store`
- [ ] Button styling matches (black background, white text)
- [ ] Page `/pages/parts/store` exists (even if placeholder)
- [ ] Mobile responsive - both buttons display correctly
- [ ] Animations work (scroll-trigger slide-in)
- [ ] No broken links

---

## Next Steps After Button Implementation

1. **Build Parts Store Page** (`/pages/parts/store`):
   - Import inventory from CSV/XLSX files
   - Create product listings
   - Add search/filter functionality
   - Set up Shopify product collection or custom page

2. **Optional Enhancements**:
   - Add search bar on Parts page
   - Create category filters (Yanmar, Westerbeke, Kohler, etc.)
   - Add "Quick Order by SKU" feature

---

## Rollback Plan

If something goes wrong:
1. Go to: **Online Store → Themes → Customize**
2. Navigate to the Parts page
3. Find the new "View more parts" button block
4. Click the **trash icon** to delete it
5. Save changes

---

## Notes

- **NO LIVE EDITS**: All work done in theme customizer preview mode
- **Unpublished theme**: Consider duplicating the live theme first to test
- **Version control**: Shopify keeps theme version history
- **Parts data ready**: Inventory files in `~/Desktop/Longitude Marine/`

---

## Ready for Implementation? ✅

**Current status**: Plan complete, ready for you to execute in Shopify Admin.

**Estimated time**: 5-10 minutes

**Risk level**: Low (non-destructive, easily reversible)
