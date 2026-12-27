-- Add mobile retail under Siwa's existing Trade & Crafts (crafts) parent.
-- Reuse the marketplace business-type tree and vendor-registration flow.

INSERT IGNORE INTO business_types
  (id, name, name_ar, icon, icon_color, description, is_parent, parent_id, active, sort_order, market_id)
SELECT
  'mobile_shop',
  'Mobile Phones & Accessories Shop',
  'متجر الهواتف المحمولة والإكسسوارات',
  'fas fa-mobile-screen-button',
  '#2563EB',
  'Mobile phones, accessories, repairs and trade-in services in Siwa.',
  FALSE,
  parent.id,
  TRUE,
  90,
  'siwa'
FROM business_types parent
WHERE parent.id = 'crafts'
  AND parent.is_parent = TRUE;
