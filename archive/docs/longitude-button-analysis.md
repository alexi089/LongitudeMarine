# Longitude Marine - "View More Parts" Button Analysis

## Current Button HTML (Contact Us For Parts)

Found in section: `shopify-section-template--16920246485079__rich_text_EJjTkN`

```html
<div class="rich-text__buttons scroll-trigger animate--slide-in" data-cascade="" style="--animation-order: 1;">
  <a href="/pages/contact" class="button button--primary">Contact Us For Parts</a>
</div>
```

## Button Classes Used
- `button` - Base button class
- `button--primary` - Primary button styling (black background, white text)

## Parent Container Classes
- `rich-text__buttons` - Container for buttons in rich text sections
- `scroll-trigger` - Triggers scroll animations
- `animate--slide-in` - Animation effect

## NEW Button Code to Add

We need to add ABOVE the current button. The new button should link to `/pages/parts/store`

```html
<div class="rich-text__buttons scroll-trigger animate--slide-in" data-cascade="" style="--animation-order: 1;">
  <a href="/pages/parts/store" class="button button--primary">View more parts</a>
</div>
```

## Implementation Plan

### Option 1: Modify the Rich Text Section via Shopify Admin
1. Go to Shopify Admin → Online Store → Themes → Customize
2. Navigate to the Parts page (`/pages/parts`)
3. Click on the rich text section that contains "Contact Us For Parts" button
4. Add a new button block ABOVE the existing button
5. Set button text to: "View more parts"
6. Set button link to: `/pages/parts/store`
7. Set button style to match (Primary)

### Option 2: Edit Theme Code Directly
1. Go to Shopify Admin → Online Store → Themes → Actions → Edit code
2. Navigate to: `templates/page.json` or the specific page template for `/pages/parts`
3. Find the section ID: `template--16920246485079__rich_text_EJjTkN`
4. Add a new button block in the section configuration

## Page Structure Check

The page uses JSON templates (Dawn theme structure):
- Main template: `templates/page.json`
- Sections: `sections/*.liquid`
- The Parts page likely uses a specific section configuration in the JSON template

## Next Steps

1. ✅ Analyzed current button structure
2. ⏳ Create the new button code
3. ⏳ Test locally if possible
4. ⏳ Provide implementation instructions for Shopify admin

## Notes

- URL path will be: `/pages/parts/store` 
- Button text: "View more parts"
- Styling: Matches existing black button (`button--primary`)
- Position: ABOVE "Contact Us For Parts" button
- **CRITICAL**: Do not edit live site directly - use preview/unpublished theme for testing
