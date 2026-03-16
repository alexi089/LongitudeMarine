# 🚀 Longitude Marine - Button Implementation Steps

**FINAL BUILD - Ready to Deploy**

---

## 📦 Files Created

All files located in: `/Users/openclaw/.openclaw/workspace/projects/longitude-build/`

1. **`shopify-button-block-config.json`** - Exact button configuration
2. **`parts-store-placeholder.html`** - Standalone placeholder page demo
3. **`parts-store-page-content.md`** - Copy-paste content for Shopify page
4. **`parts-page-demo.html`** - Full page demo matching Dawn theme exactly
5. **`IMPLEMENTATION-STEPS.md`** - This file

---

## 🎯 Implementation Sequence

### Phase 1: Create the Store Page ⏱️ 3 minutes

1. **Open Shopify Admin**
   - Log in to your Shopify admin panel
   - Navigate to: **Online Store → Pages**

2. **Create New Page**
   - Click: **Add page** button (top right)
   
3. **Configure Page**
   - **Title:** `Parts Store`
   - **URL handle:** `store` (will become `/pages/store`)
   - **Content:** Copy from `parts-store-page-content.md` (choose Simple or Full version)
   - **Visibility:** Visible
   - **Template:** Default page template
   
4. **Save**
   - Click **Save** button
   - ⚠️ **DO NOT publish** to navigation yet - just save the page

✅ **Checkpoint:** Page `/pages/store` now exists and is accessible

---

### Phase 2: Add Button to Parts Page ⏱️ 5 minutes

1. **Open Theme Customizer**
   - Navigate to: **Online Store → Themes**
   - Click: **Customize** (on your live theme)
   
2. **Navigate to Parts Page**
   - In the customizer top bar, click the page dropdown
   - Select: **Pages → Parts**
   - You should see the current Parts page with "Contact Us For Parts" button

3. **Find the Rich Text Section**
   - Scroll down to the section with "Contact Us For Parts" button
   - Click on that section to select it
   - Left sidebar will show section settings

4. **Add New Button Block**
   - In the left sidebar, scroll to the **Blocks** area
   - Click: **Add block**
   - Select: **Button**
   - A new button block will appear at the bottom of the blocks list

5. **Configure New Button**
   In the button block settings:
   - **Button label:** `View more parts` (exactly as shown)
   - **Button link:** Click "Select link" → **Pages** → **Parts Store** (or manually enter `/pages/store`)
   - **Use secondary button style:** Make sure this is **UNCHECKED** (we want primary black style)
   - Leave Button label 2 and Button link 2 **EMPTY**

6. **Reorder Blocks (CRITICAL)**
   - In the blocks list, find your new "View more parts" button block
   - Click and **DRAG** it **ABOVE** the "Contact Us For Parts" button block
   - Order should be:
     1. View more parts (NEW - at top)
     2. Contact Us For Parts (EXISTING - below)

7. **Save**
   - Click **Save** in the top right
   - ⚠️ **DO NOT close** the customizer yet

✅ **Checkpoint:** Both buttons now appear in correct order

---

### Phase 3: Preview & Test ⏱️ 2 minutes

1. **Preview in Customizer**
   - Still in the customizer, look at the preview pane
   - Navigate to the Parts page if not already there
   - Verify:
     - ✅ "View more parts" button appears FIRST (top)
     - ✅ "Contact Us For Parts" button appears SECOND (below)
     - ✅ Both buttons are black with white text
     - ✅ Buttons are centered

2. **Test Links**
   - Click **Preview** button (top right - looks like an eye icon)
   - Opens preview in new tab
   - Navigate to `/pages/parts`
   - Click "View more parts" button
     - Should go to `/pages/store` (your new page)
   - Go back, click "Contact Us For Parts"
     - Should go to `/pages/contact` (existing)

3. **Test Mobile View**
   - In preview or customizer, toggle mobile view
   - Verify both buttons stack properly
   - Text is readable
   - Links still work

✅ **Checkpoint:** Everything works in preview mode

---

### Phase 4: Publish (When Ready) ⏱️ 1 minute

**⚠️ ONLY do this when you're 100% satisfied with the preview**

1. **In Theme Customizer**
   - Click **Save** one more time (top right)
   - Changes are now LIVE

2. **Verify Live Site**
   - Open a new incognito/private browser window
   - Visit: `https://longitudemarine.com/pages/parts`
   - Verify buttons appear correctly
   - Test both links

✅ **Done!** Button is live

---

## 📊 Visual Reference

Open `parts-page-demo.html` in your browser to see EXACTLY how it will look.

```bash
open /Users/openclaw/.openclaw/workspace/projects/longitude-build/parts-page-demo.html
```

---

## 🔍 Troubleshooting

### Button doesn't appear
- **Check:** Did you add the button block to the correct section?
- **Fix:** Make sure you're editing the Rich Text section on the Parts page

### Button is in wrong order (below instead of above)
- **Check:** Did you drag the block to reorder it?
- **Fix:** In customizer, drag "View more parts" block ABOVE "Contact Us For Parts"

### Button links to wrong page
- **Check:** Button link field
- **Fix:** Should be `/pages/store` or select "Parts Store" from page picker

### Button has wrong styling (outline instead of solid black)
- **Check:** "Use secondary button style" checkbox
- **Fix:** Make sure it's UNCHECKED

### Page not found when clicking button
- **Check:** Did you create the `/pages/store` page?
- **Fix:** Complete Phase 1 first

---

## 🔄 Rollback Instructions

If you need to undo:

1. **Go to:** Online Store → Themes → Customize
2. **Navigate to:** Parts page
3. **Find:** "View more parts" button block
4. **Click:** Three dots menu → **Remove block**
5. **Save**

To restore previous theme version:
1. **Go to:** Online Store → Themes
2. **Find:** Theme actions dropdown
3. **Select:** View theme history
4. **Choose:** Version before your changes
5. **Restore**

---

## ✅ Final Checklist

Before publishing:

- [ ] `/pages/store` page exists and has content
- [ ] "View more parts" button added to Parts page
- [ ] Button text is exactly: "View more parts"
- [ ] Button links to: `/pages/store`
- [ ] Button appears ABOVE "Contact Us For Parts"
- [ ] Both buttons have black background (primary style)
- [ ] Tested in preview mode
- [ ] Tested on mobile view
- [ ] Both links work correctly
- [ ] Ready to publish

---

## 🎉 Success Criteria

When complete, visitors to `/pages/parts` will see:

1. Parts page header and description (existing)
2. **NEW:** "View more parts" button (links to `/pages/store`)
3. **EXISTING:** "Contact Us For Parts" button (links to `/pages/contact`)
4. Brand logos (existing)

Total implementation time: **~10 minutes**

---

**Built by:** Carmack 🚀 + Alex  
**Date:** March 15, 2026  
**Status:** ✅ Ready to Deploy
