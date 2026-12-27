/**
 * Vendor Interface — Bilingual Translation Dictionary
 * Covers all UI chrome: nav, buttons, labels, gallery, form elements.
 * Field DATA entered by vendor is never translated here.
 */

export type Lang = 'en' | 'ar' | 'zh';

const strings = {
  en: {
    // ── Layout / Sidebar ─────────────────────────────────────────
    vendorHub:          'VENDOR HUB',
    activeBusiness:     'Active Business:',
    switchBusiness:     'Switch',
    premiumTier:        'Premium Tier',
    trialTier:          'Trial',
    freeTier:           'Free',

    // Nav groups
    navDashboard:       'DASHBOARD',
    navBusinessProfile: 'BUSINESS PROFILE',
    navMinisiteBuilder: 'MINISITE BUILDER',
    navMarketplace:     'MARKETPLACE',
    navVendorTiers:     'VENDOR TIERS',

    // Nav items
    overview:           'Overview',
    analytics:          'Analytics',
    editInformation:    'Edit Information',
    mediaGallery:       'Media Gallery',
    designStudio:       'Design Studio',
    publishSettings:    'Publish Settings',
    marketplaceReqs:    'Marketplace Requests',
    myOffers:           'My Submitted Offers',
    myVendorTier:       'My Vendor Tier',
    requestUpgrade:     'Request Upgrade',

    // Header bar
    viewLiveMinisite:   'View Live Minisite',
    mediaUsage:         'Media',

    // ── Vendor Studio page ────────────────────────────────────────
    siwaStudio:         'SIWA STUDIO',
    swiftDataEntry:     'SWIFT DATA ENTRY',
    completion:         'COMPLETION',
    preview:            'PREVIEW',
    publish:            'PUBLISH',
    saving:             'SAVING...',
    saved:              'SAVED',

    // Studio tabs
    tabCore:            'CORE IDENTITY',
    tabCommon:          'UNIVERSAL DNA',
    tabUnique:          'UNIQUE TYPOLOGY',

    // Section sidebar
    coreSections:       'CORE SECTIONS',
    universalSections:  'UNIVERSAL SECTIONS',
    typologySections:   'TYPOLOGY SECTIONS',
    completed:          'COMPLETED',
    pctFilled:          '% FILLED',

    // Section canvas
    fillDetails:        'Fill in the details for this section. Changes will be saved globally.',

    // Loading
    preparingStudio:    'PREPARING SWIFT STUDIO',

    // ── DynamicForm ───────────────────────────────────────────────
    // Origin badges
    badgeUnique:        'UNIQUE',
    badgeUniversal:     'UNIVERSAL',
    badgeInherited:     'INHERITED',

    // Feature badges
    badgePremium:       'PREMIUM',
    upgradeToUnlock:    'UPGRADE TO UNLOCK',
    trialEndingSoon:    'TRIAL ENDING SOON',
    trialExpiresIn:     'Your premium access expires in',
    hours:              'hours.',
    upgradeNow:         'UPGRADE NOW',

    // Rich text / Narrative editor
    masterStoryteller:  'MASTER STORYTELLER',
    words:              'WORDS',
    clickExpand:        'CLICK TO EXPAND NARRATIVE CANVAS',
    openEditor:         'OPEN EDITOR',
    cinematicNarrative: 'CINEMATIC NARRATIVE STUDIO',
    zenMode:            'ZEN MODE',
    aiMagic:            'AI MAGIC',
    generating:         'GENERATING...',

    // Image/Camera upload
    insertImageDevice:  'Insert Image (Device)',
    insertImageCamera:  'Insert Image (Camera)',

    // Gallery manager
    galleryAssets:      'GALLERY ASSETS',
    images:             'IMAGES',
    clickExpandGallery: 'CLICK TO EXPAND CINEMATIC MANAGER',
    manageMedia:        'MANAGE MEDIA',
    processing:         'PROCESSING...',
    slot:               'SLOT',
    slideSettings:      'SLIDE SETTINGS',
    displayMode:        'Display Mode',
    showCaption:        'Show Caption',
    imageUrlExternal:   'IMAGE URL (EXTERNAL)',
    pasteImageLink:     'Paste image link here...',
    caption:            'CAPTION / ALT TEXT',
    writeCaption:       'Write a descriptive caption...',
    minisiteHero:       'MINISITE HERO',
    mainSiteHero:       'MAIN SITE HERO',
    addMoreMedia:       'ADD MORE MEDIA',
    addViaCamera:       'ADD VIA CAMERA',
    dragDrop:           'Click or drag media files here',
    supportedFormats:   'Images & Videos supported',

    // Video / YouTube
    cinematicPreview:   'CINEMATIC PREVIEW',
    readyToStream:      'READY TO STREAM',
    noVideoLink:        'NO VIDEO LINK',
    upgradeForYoutube:  'UPGRADE FOR YOUTUBE',
    pasteYouTube:       'Paste YouTube URL or ID...',
    youtubeLocked:      'YouTube locked for this tier',

    // Map
    enterCoords:        'ENTER COORDINATES TO PREVIEW',
    openInMaps:         'OPEN IN GOOGLE MAPS',
    coordsPlaceholder:  'Latitude, Longitude (e.g. 29.2023, 25.5244)',

    // Star rating
    outOf:              '/ 5',

    // Boolean toggle
    enabled:            'ENABLED / ACTIVE',
    disabled:           'DISABLED / INACTIVE',

    // Select / multiselect
    selectOption:       '— Select an option —',
    adminDefinedOpts:   'Options defined by admin • Admin-locked choices',
    adminToggle:        'Options defined by admin • Click to toggle selections',

    // File size error
    fileTooLarge:       'File too large for your current tier',
    yourLimit:          'Your limit is',
    reduceOrUpgrade:    'Please reduce size or upgrade.',
    filesExceedLimit:   'files exceed your',
    mbLimit:            'MB limit.',

    // Media synchronized
    mediaSynced:        'Media Synchronized',
    assetsAdded:        'assets added',
    mediaUploadFailed:  'Media Upload Failed',

    // Language toggle
    langToggle:         'عربي',
  },

  ar: {
    // ── Layout / Sidebar ─────────────────────────────────────────
    vendorHub:          'مركز البائع',
    activeBusiness:     'النشاط التجاري:',
    switchBusiness:     'تغيير',
    premiumTier:        'الباقة المميزة',
    trialTier:          'تجريبي',
    freeTier:           'مجاني',

    // Nav groups
    navDashboard:       'لوحة التحكم',
    navBusinessProfile: 'الملف التجاري',
    navMinisiteBuilder: 'بناء الموقع',
    navMarketplace:     'السوق',
    navVendorTiers:     'باقات البائع',

    // Nav items
    overview:           'نظرة عامة',
    analytics:          'التحليلات',
    editInformation:    'تعديل المعلومات',
    mediaGallery:       'معرض الوسائط',
    designStudio:       'استوديو التصميم',
    publishSettings:    'إعدادات النشر',
    marketplaceReqs:    'طلبات السوق',
    myOffers:           'عروضي المقدمة',
    myVendorTier:       'باقتي',
    requestUpgrade:     'طلب ترقية',

    // Header bar
    viewLiveMinisite:   'عرض الموقع المباشر',
    mediaUsage:         'الوسائط',

    // ── Vendor Studio page ────────────────────────────────────────
    siwaStudio:         'استوديو سيوة',
    swiftDataEntry:     'إدخال البيانات السريع',
    completion:         'نسبة الاكتمال',
    preview:            'معاينة',
    publish:            'نشر',
    saving:             'جاري الحفظ...',
    saved:              'تم الحفظ',

    // Studio tabs
    tabCore:            'الهوية الأساسية',
    tabCommon:          'الحمض النووي العام',
    tabUnique:          'النمط الفريد',

    // Section sidebar
    coreSections:       'الأقسام الأساسية',
    universalSections:  'الأقسام العامة',
    typologySections:   'أقسام النمط',
    completed:          'مكتمل',
    pctFilled:          '% مكتمل',

    // Section canvas
    fillDetails:        'أدخل تفاصيل هذا القسم. سيتم حفظ التغييرات تلقائيًا.',

    // Loading
    preparingStudio:    'جاري تحضير الاستوديو',

    // ── DynamicForm ───────────────────────────────────────────────
    // Origin badges
    badgeUnique:        'فريد',
    badgeUniversal:     'عام',
    badgeInherited:     'موروث',

    // Feature badges
    badgePremium:       'مميز',
    upgradeToUnlock:    'ترقية للفتح',
    trialEndingSoon:    'تنتهي التجربة قريبًا',
    trialExpiresIn:     'تنتهي صلاحية وصولك المميز خلال',
    hours:              'ساعة.',
    upgradeNow:         'ترقية الآن',

    // Rich text / Narrative editor
    masterStoryteller:  'محرر القصص',
    words:              'كلمة',
    clickExpand:        'انقر لفتح محرر النصوص',
    openEditor:         'فتح المحرر',
    cinematicNarrative: 'استوديو السرد السينمائي',
    zenMode:            'وضع التركيز',
    aiMagic:            'السحر الذكي',
    generating:         'جاري التوليد...',

    // Image/Camera upload
    insertImageDevice:  'إدراج صورة (الجهاز)',
    insertImageCamera:  'إدراج صورة (الكاميرا)',

    // Gallery manager
    galleryAssets:      'الصور والوسائط',
    images:             'صورة',
    clickExpandGallery: 'انقر لإدارة الوسائط',
    manageMedia:        'إدارة الوسائط',
    processing:         'جاري المعالجة...',
    slot:               'خانة',
    slideSettings:      'إعدادات الشريحة',
    displayMode:        'وضع العرض',
    showCaption:        'إظهار التعليق',
    imageUrlExternal:   'رابط الصورة الخارجي',
    pasteImageLink:     'الصق رابط الصورة هنا...',
    caption:            'التعليق / النص البديل',
    writeCaption:       'اكتب تعليقاً وصفياً...',
    minisiteHero:       'صورة الموقع الرئيسية',
    mainSiteHero:       'صورة الصفحة الرئيسية',
    addMoreMedia:       'إضافة المزيد من الوسائط',
    addViaCamera:       'التقاط بالكاميرا',
    dragDrop:           'انقر أو اسحب الملفات هنا',
    supportedFormats:   'يدعم الصور والفيديو',

    // Video / YouTube
    cinematicPreview:   'معاينة الفيديو',
    readyToStream:      'جاهز للبث',
    noVideoLink:        'لا يوجد رابط فيديو',
    upgradeForYoutube:  'ترقية لليوتيوب',
    pasteYouTube:       'الصق رابط يوتيوب أو المعرف...',
    youtubeLocked:      'يوتيوب غير متاح في هذه الباقة',

    // Map
    enterCoords:        'أدخل الإحداثيات للمعاينة',
    openInMaps:         'فتح في خرائط جوجل',
    coordsPlaceholder:  'خط العرض، خط الطول (مثال: 29.2023، 25.5244)',

    // Star rating
    outOf:              'من 5',

    // Boolean toggle
    enabled:            'مفعّل / نشط',
    disabled:           'معطّل / غير نشط',

    // Select / multiselect
    selectOption:       '— اختر خياراً —',
    adminDefinedOpts:   'خيارات محددة من الإدارة • مقفلة',
    adminToggle:        'خيارات محددة من الإدارة • انقر للتحديد',

    // File size error
    fileTooLarge:       'الملف كبير جدًا لباقتك الحالية',
    yourLimit:          'حدك هو',
    reduceOrUpgrade:    'يرجى تقليل الحجم أو الترقية.',
    filesExceedLimit:   'ملف/ملفات تتجاوز حد',
    mbLimit:            'ميجابايت.',

    // Media synchronized
    mediaSynced:        'تمت مزامنة الوسائط',
    assetsAdded:        'ملف مضاف',
    mediaUploadFailed:  'فشل رفع الوسائط',

    // Language toggle
    langToggle:         'English',
  },

  zh: {
    // ── Layout / Sidebar ─────────────────────────────────────────
    vendorHub:          '商家中心',
    activeBusiness:     '当前商家：',
    switchBusiness:     '切换',
    premiumTier:        '高级版',
    trialTier:          '试用版',
    freeTier:           '免费版',

    // Nav groups
    navDashboard:       '控制面板',
    navBusinessProfile: '商家资料',
    navMinisiteBuilder: '微站建设',
    navMarketplace:     '市场平台',
    navVendorTiers:     '商家套餐',

    // Nav items
    overview:           '概览',
    analytics:          '数据分析',
    editInformation:    '编辑信息',
    mediaGallery:       '媒体库',
    designStudio:       '设计工作室',
    publishSettings:    '发布设置',
    marketplaceReqs:    '市场需求',
    myOffers:           '我的报价',
    myVendorTier:       '我的套餐',
    requestUpgrade:     '申请升级',

    // Header bar
    viewLiveMinisite:   '查看在线微站',
    mediaUsage:         '媒体用量',

    // ── Vendor Studio page ────────────────────────────────────────
    siwaStudio:         '锡瓦工作室',
    swiftDataEntry:     '快速数据录入',
    completion:         '完成度',
    preview:            '预览',
    publish:            '发布',
    saving:             '保存中...',
    saved:              '已保存',

    // Studio tabs
    tabCore:            '核心信息',
    tabCommon:          '通用板块',
    tabUnique:          '专属特色',

    // Section sidebar
    coreSections:       '核心板块',
    universalSections:  '通用板块',
    typologySections:   '特色板块',
    completed:          '已完成',
    pctFilled:          '% 已填写',

    // Section canvas
    fillDetails:        '填写此板块的详细信息，更改将自动保存。',

    // Loading
    preparingStudio:    '正在准备工作室',

    // ── DynamicForm ───────────────────────────────────────────────
    badgeUnique:        '专属',
    badgeUniversal:     '通用',
    badgeInherited:     '继承',

    // Feature badges
    badgePremium:       '高级',
    upgradeToUnlock:    '升级解锁',
    trialEndingSoon:    '试用即将到期',
    trialExpiresIn:     '您的高级权限将在',
    hours:              '小时后到期。',
    upgradeNow:         '立即升级',

    // Rich text / Narrative editor
    masterStoryteller:  '故事编辑器',
    words:              '字',
    clickExpand:        '点击展开富文本编辑器',
    openEditor:         '打开编辑器',
    cinematicNarrative: '沉浸式叙事工作室',
    zenMode:            '专注模式',
    aiMagic:            'AI 润色',
    generating:         '生成中...',

    // Image/Camera upload
    insertImageDevice:  '插入图片（设备）',
    insertImageCamera:  '插入图片（相机）',

    // Gallery manager
    galleryAssets:      '图库资源',
    images:             '张图片',
    clickExpandGallery: '点击管理媒体资源',
    manageMedia:        '管理媒体',
    processing:         '处理中...',
    slot:               '位置',
    slideSettings:      '幻灯片设置',
    displayMode:        '显示模式',
    showCaption:        '显示说明',
    imageUrlExternal:   '外部图片链接',
    pasteImageLink:     '在此粘贴图片链接...',
    caption:            '说明 / 替代文本',
    writeCaption:       '输入描述性文字...',
    minisiteHero:       '微站主图',
    mainSiteHero:       '主站主图',
    addMoreMedia:       '添加更多媒体',
    addViaCamera:       '通过相机添加',
    dragDrop:           '点击或拖拽文件到此处',
    supportedFormats:   '支持图片和视频',

    // Video / YouTube
    cinematicPreview:   '视频预览',
    readyToStream:      '准备播放',
    noVideoLink:        '暂无视频链接',
    upgradeForYoutube:  '升级解锁 YouTube',
    pasteYouTube:       '粘贴 YouTube 链接或 ID...',
    youtubeLocked:      '当前套餐不支持 YouTube',

    // Map
    enterCoords:        '输入坐标以预览',
    openInMaps:         '在谷歌地图中打开',
    coordsPlaceholder:  '纬度, 经度 (例如 29.2023, 25.5244)',

    // Star rating
    outOf:              '/ 5',

    // Boolean toggle
    enabled:            '已启用',
    disabled:           '已禁用',

    // Select / multiselect
    selectOption:       '— 请选择 —',
    adminDefinedOpts:   '管理员预设选项 • 已锁定',
    adminToggle:        '管理员预设选项 • 点击切换',

    // File size error
    fileTooLarge:       '文件超出当前套餐限制',
    yourLimit:          '您的限制为',
    reduceOrUpgrade:    '请压缩文件或升级套餐。',
    filesExceedLimit:   '个文件超出',
    mbLimit:            'MB 限制。',

    // Media synchronized
    mediaSynced:        '媒体已同步',
    assetsAdded:        '个文件已添加',
    mediaUploadFailed:  '媒体上传失败',

    // Language toggle
    langToggle:         'EN / عربي',
  },
} as const;

export type StringKey = keyof typeof strings.en;
export type Translations = typeof strings.en;

export function getStrings(lang: Lang): Translations {
  return strings[lang] as Translations;
}

export default strings;
