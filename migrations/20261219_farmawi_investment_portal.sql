-- Farmawi Without Limits (بلا حدود للاستثمار — فرماوي بلا حدود)
-- Native SiWiFy integration: multi-tenant [slug] + custom domain support,
-- protected OTK units, 6-point verification lock, intake/advisory requests,
-- private contract rooms, and ad-spend recovery logs.

CREATE TABLE IF NOT EXISTS farmawi_units (
  id VARCHAR(64) PRIMARY KEY,
  business_id VARCHAR(64) NOT NULL,
  slug VARCHAR(120) NOT NULL,
  title VARCHAR(255) NOT NULL,
  location VARCHAR(255) NOT NULL,
  land_form VARCHAR(32) NOT NULL DEFAULT 'farm',
  land_form_label VARCHAR(80) NOT NULL DEFAULT 'مزرعة قائمة',
  legal_status VARCHAR(32) NOT NULL DEFAULT 'licensed',
  legal_status_label VARCHAR(80) NOT NULL DEFAULT 'مقننة',
  status_label VARCHAR(120) NOT NULL DEFAULT 'للبيع أو المشاركة',
  listing_type VARCHAR(24) NOT NULL DEFAULT 'managed',
  is_recommended TINYINT(1) NOT NULL DEFAULT 0,
  soil_type VARCHAR(255) DEFAULT NULL,
  coordinates VARCHAR(120) DEFAULT NULL,
  contact_phone VARCHAR(40) DEFAULT NULL,
  show_coordinates TINYINT(1) NOT NULL DEFAULT 0,
  show_contact_button TINYINT(1) NOT NULL DEFAULT 0,
  current_title VARCHAR(255) DEFAULT NULL,
  current_desc TEXT,
  vision_title VARCHAR(255) DEFAULT NULL,
  vision_desc TEXT,
  media JSON,
  verification_status VARCHAR(32) NOT NULL DEFAULT 'unverified',
  verified_at DATE DEFAULT NULL,
  verification_notes TEXT,
  override_recommendation TINYINT(1) NOT NULL DEFAULT 0,
  verification_checks JSON,
  active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_farmawi_unit_slug (business_id, slug),
  KEY idx_farmawi_units_business (business_id, active)
);

CREATE TABLE IF NOT EXISTS farmawi_otk_tokens (
  id VARCHAR(64) PRIMARY KEY,
  business_id VARCHAR(64) NOT NULL,
  unit_slug VARCHAR(120) NOT NULL,
  code VARCHAR(64) NOT NULL,
  holder VARCHAR(255) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'active',
  used_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_farmawi_otk_code (code),
  KEY idx_farmawi_otk_unit (business_id, unit_slug, status)
);

CREATE TABLE IF NOT EXISTS farmawi_requests (
  id VARCHAR(64) PRIMARY KEY,
  business_id VARCHAR(64) NOT NULL,
  ref_code VARCHAR(32) NOT NULL,
  request_type VARCHAR(24) NOT NULL,
  owner_name VARCHAR(255) NOT NULL,
  contact VARCHAR(120) NOT NULL,
  location VARCHAR(255) DEFAULT NULL,
  area VARCHAR(120) DEFAULT NULL,
  listing_type VARCHAR(24) DEFAULT 'managed',
  legal_status VARCHAR(32) DEFAULT 'under_licensing',
  unit_slug VARCHAR(120) DEFAULT NULL,
  notes TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'pending_review',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_farmawi_req_ref (ref_code),
  KEY idx_farmawi_req_biz (business_id, request_type, status)
);

CREATE TABLE IF NOT EXISTS farmawi_contract_rooms (
  id VARCHAR(64) PRIMARY KEY,
  business_id VARCHAR(64) NOT NULL,
  access_code VARCHAR(64) NOT NULL,
  unit_slug VARCHAR(120) DEFAULT NULL,
  deal_value DECIMAL(14,2) NOT NULL DEFAULT 2500000.00,
  commission_rate DECIMAL(5,2) NOT NULL DEFAULT 3.00,
  status VARCHAR(24) NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_farmawi_contract_code (access_code),
  KEY idx_farmawi_contract_biz (business_id, status)
);

CREATE TABLE IF NOT EXISTS farmawi_ad_recovery_logs (
  id VARCHAR(64) PRIMARY KEY,
  business_id VARCHAR(64) NOT NULL,
  unit_slug VARCHAR(120) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  recorded_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_farmawi_recovery_biz (business_id, recorded_date)
);

-- Seed Farmawi business tenant in SiWiFy businesses registry
INSERT IGNORE INTO businesses (
  id, name, name_ar, slug, type_id, market_id,
  status, published, is_published, active,
  is_recommended, is_trusted, is_standalone,
  custom_domain, custom_domain_verified,
  custom_data
) VALUES (
  'farmawi-without-limits',
  'Farmawi Without Limits',
  'بلا حدود للاستثمار — فرماوي بلا حدود',
  'belahdood',
  'agriculture_industry',
  'siwa',
  'active',
  1,
  1,
  1,
  1,
  1,
  1,
  'farmawibelahodod.com',
  1,
  JSON_OBJECT(
    'minisite_vertical', 'farmawi',
    'tagline', 'منصة بلا حدود للاستثمار — بوابة الأراضي والمزارع في سيوة',
    'partner_credit', 'siwify.com'
  )
);

-- Seed initial agricultural units
INSERT IGNORE INTO farmawi_units (
  id, business_id, slug, title, location,
  land_form, land_form_label, legal_status, legal_status_label, status_label,
  listing_type, is_recommended, soil_type, coordinates, contact_phone,
  show_coordinates, show_contact_button,
  current_title, current_desc, vision_title, vision_desc,
  media, verification_status, verified_at, verification_notes,
  override_recommendation, verification_checks, active
) VALUES
(
  'fw-unit-maraqi-25f',
  'farmawi-without-limits',
  'maraqi-olive-farm-25f',
  'مزرعة زيتون ونخيل قائمة — 25 فدان (المراقي)',
  'المراقي، واحة سيوة',
  'farm',
  'مزرعة قائمة',
  'licensed',
  'مقننة',
  'للبيع أو المشاركة',
  'managed',
  1,
  'رملية طميية خفيفة + بئر ارتوازي',
  '29.2184° N, 25.3196° E',
  '201000000001',
  0,
  0,
  'الوضع الحالي (كما هي)',
  '15 فداناً مزروعة زيتون ونخيل + 10 أفدنة فضاء للتوسع.',
  'رؤية بلا حدود (خارج الصندوق)',
  'زراعة طبية وعطرية تكاملية + طاقة شمسية وتجفيف مبدئي.',
  JSON_ARRAY(
    JSON_OBJECT('label', 'لقطة جوية شاملة', 'src', 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop'),
    JSON_OBJECT('label', 'البئر والطاقة', 'src', 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?q=80&w=1200&auto=format&fit=crop'),
    JSON_OBJECT('label', 'خطوط الري', 'src', 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=1200&auto=format&fit=crop')
  ),
  'verified',
  '2026-11-15',
  'تم التحقق الميداني والمستندات الأولية.',
  0,
  JSON_OBJECT('identity', true, 'legal', true, 'boundaries', true, 'waterSoil', true, 'access', true, 'media', true),
  1
),
(
  'fw-unit-aghurmi-10f',
  'farmawi-without-limits',
  'aghurmi-land-10f',
  'أرض فضاء قابلة للاستصلاح — 10 فدان (أغورمي)',
  'أغورمي، واحة سيوة',
  'space',
  'أرض فضاء',
  'under_licensing',
  'تحت التقنين',
  'إيجار طويل أو مشاركة',
  'subscription',
  0,
  'رملية مستوية + قرب من آبار',
  '29.2041° N, 25.5412° E',
  '201000000002',
  1,
  1,
  'الوضع الحالي (كما هي)',
  'مساحة فضاء مفتوحة بعرض مباشر من العارض المشترك.',
  'رؤية بلا حدود (خارج الصندوق)',
  'تأسيس مشروع أعلاف أو نباتات عطرية بعد استكمال التقنين.',
  JSON_ARRAY(
    JSON_OBJECT('label', 'أرض أغورمي', 'src', 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=80&w=1200&auto=format&fit=crop'),
    JSON_OBJECT('label', 'المسار والمدخل', 'src', 'https://images.unsplash.com/photo-1542401886-65d6c61db217?q=80&w=1200&auto=format&fit=crop')
  ),
  'unverified',
  NULL,
  'عرض اشتراك مباشر بانتظار استكمال الفحص.',
  0,
  JSON_OBJECT('identity', true, 'legal', false, 'boundaries', false, 'waterSoil', false, 'access', true, 'media', true),
  1
);

-- Seed initial OTK token & private contract room
INSERT IGNORE INTO farmawi_otk_tokens (id, business_id, unit_slug, code, holder, status)
VALUES ('fw-otk-seed-1', 'farmawi-without-limits', 'maraqi-olive-farm-25f', 'OTK-7K2M-9P4Q', 'رمز تجريبي (إدارة)', 'active');

INSERT IGNORE INTO farmawi_contract_rooms (id, business_id, access_code, unit_slug, deal_value, commission_rate, status, notes)
VALUES ('fw-contr-seed-2026', 'farmawi-without-limits', 'CONTR-2026', 'maraqi-olive-farm-25f', 2500000.00, 3.00, 'active', 'مسودة عقد وساطة وعمولة — بلا حدود');
