-- Native SiWiFy Flagship Eco-Lodge Minisite (100% standard schema & /vendor dashboard managed)
-- Respects businesses, vendor_gallery, section_blogs, and units tables without custom overrides.

INSERT IGNORE INTO businesses (
  id, name, name_ar, slug, type_id, market_id,
  vendor_phone, status, published, is_published, active,
  is_recommended, is_trusted, is_standalone,
  custom_data
) VALUES (
  'siwa-kershef-ecolodge',
  'Siwa Kershef Eco-Lodge',
  'نزل سيوة كرشيف البيئي',
  'siwa-ecolodge',
  'eco_lodge',
  'siwa',
  '01000000010',
  'active',
  1,
  1,
  1,
  1,
  1,
  1,
  JSON_OBJECT(
    'tagline', 'نزل بيئي مبني بالكرشيف والملح الصخري وسط بساتين النخيل وبحيرات الملح — حجز مباشر بدون عمولة',
    'description', 'إقامة بيئية أصيلة في واحة سيوة مبنية بالطين والملح وجريد النخل، تضم أجنحة كرشيف مطلة على بحيرات الملح، عين مياه دافئة، ومطبخ سيوي عضوي.',
    'sec_1_identity', JSON_OBJECT(
      'tagline', 'Authentic Kershef Eco-Lodge in Siwa Oasis — Direct Booking, 0% Commission',
      'description', 'Hand-built salt-rock and clay eco-lodge surrounded by palm groves and salt lakes in Siwa Oasis.',
      'whatsapp', '01000000010',
      'cover_image', 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=1600&auto=format&fit=crop'
    ),
    'sec_2_ambience', JSON_OBJECT(
      'atmosphere', 'هدوء صحراوي تام، إضاءة بالشموع ليلاً، وإطلالات مباشرة على بحر الرمال وبحيرات الملح',
      'architecture', 'عمارة كرشيف سيوية تقليدية تحافظ على برودة الغرف صيفاً ودفئها شتاءً بدون تكييف'
    ),
    'sec_3_facilities', JSON_OBJECT(
      'highlights', JSON_ARRAY('عين مياه دافئة خاصة', 'مطبخ سيوي عضوي', 'طاقة شمسية نظيفة', 'تنظيم سفاري 4x4', 'تأمل ومراقبة النجوم')
    )
  )
);

-- Approved gallery photos for native Minisite Carousel & Gallery
INSERT IGNORE INTO vendor_gallery (
  id, business_id, section_id, url, caption, is_hero,
  upload_status, approval_status, show_on_minisite, show_on_main
) VALUES
(
  'vg-ecolodge-1',
  'siwa-kershef-ecolodge',
  'sec_1_identity',
  'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=1600&auto=format&fit=crop',
  'الواجهة الرئيسية لنزل كرشيف وسط النخيل',
  1,
  'completed',
  'approved',
  1,
  1
),
(
  'vg-ecolodge-2',
  'siwa-kershef-ecolodge',
  'sec_2_ambience',
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=1600&auto=format&fit=crop',
  'جناح كرشيف تقليدي بإطلالة صحراوية',
  0,
  'completed',
  'approved',
  1,
  0
),
(
  'vg-ecolodge-3',
  'siwa-kershef-ecolodge',
  'sec_3_facilities',
  'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=1600&auto=format&fit=crop',
  'عين المياه الدافئة ومنطقة الاستشفاء',
  0,
  'completed',
  'approved',
  1,
  0
);

-- Published blog stories for native Minisite Blog
INSERT IGNORE INTO section_blogs (
  id, section_id, business_id, title, slug, content, excerpt,
  featured_image_url, status, published_at, show_on_minisite, show_on_main, language
) VALUES
(
  'sb-ecolodge-1',
  'sec_2_ambience',
  'siwa-kershef-ecolodge',
  'لماذا يفضل الزوار النزل البيئية المبنية بالكرشيف في سيوة؟',
  'why-kershef-ecolodge-siwa',
  'تُبنى جدران الكرشيف من الملح الصخري المستخرج من بحيرات سيوة ممزوجاً بالطين وجريد النخل، ما يمنح عزلاً حرارياً طبيعياً وتجربة إقامة هادئة خالية من الضوضاء.',
  'تعرّف على أسرار عمارة الكرشيف السيوية ولماذا تُعد الإقامة البيئية الخيار الأكثر طلباً في الواحة.',
  'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?q=80&w=1200&auto=format&fit=crop',
  'published',
  NOW(),
  1,
  1,
  'ar'
);

-- Native room/suite units in the standard units table
INSERT IGNORE INTO units (
  id, market_id, business_id, slug, title_ar, title_en,
  unit_type, listing_kind, bedrooms, bathrooms, area_sqm,
  price, currency, min_stay_nights, available_from,
  finishing, furnished, status, amenities, active
) VALUES
(
  'unit-ecolodge-salt-suite',
  'siwa',
  'siwa-kershef-ecolodge',
  'salt-lake-kershef-suite',
  'جناح كرشيف مطل على بحيرة الملح',
  'Salt Lake Kershef Suite',
  'suite',
  'rent_night',
  1,
  1,
  55,
  3800,
  'EGP',
  2,
  '2026-12-22',
  'kershef_eco',
  1,
  'available',
  JSON_ARRAY('إفطار سيوي عضوي', 'تراس خاص', 'إضاءة شمسية', 'دخول العين الدافئة'),
  1
),
(
  'unit-ecolodge-palm-villa',
  'siwa',
  'siwa-kershef-ecolodge',
  'palm-grove-family-lodge',
  'كوخ عائلي وسط بستان النخيل (غرفتان)',
  'Palm Grove Family Lodge (2 BR)',
  'bungalow',
  'rent_night',
  2,
  2,
  95,
  6200,
  'EGP',
  2,
  '2026-12-22',
  'kershef_eco',
  1,
  'available',
  JSON_ARRAY('حديقة خاصة', 'إفطار وعشاء سيوي', 'طاقة شمسية', 'مناسب للعائلات'),
  1
);
