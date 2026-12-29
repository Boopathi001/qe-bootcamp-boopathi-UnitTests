# SHOP-ST-010: About Us Page

**Epic:** SHOP-EP-008 Content & Support Pages
**Status:** Implemented

**User Story:** As a visitor, I want to learn what ShopNest and SpurQLabs are, so that I understand the context of the site.

## Behaviour (as built)
`/about` is a static page with a heading and three cards. No data or forms. It is linked from the nav and footer.

## UI Elements
`about-page`, `nav-about`, `footer-about`

## Acceptance Criteria
- **AC1:** The page shows the cards "Why ShopNest exists", "Built for testing practice" and "About SpurQLabs" with no console errors.
- **AC2:** The nav and footer links open `/about`.

## Layers Touched
Frontend only: `pages/About.jsx`.
