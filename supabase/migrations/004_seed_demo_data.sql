-- Bunon (বুনন) Bengali Saree E-commerce MVP
-- Migration 004: Initial Demo Storefront Seed Data (Safe to edit/replace from Admin Dashboard)

insert into public.store_settings (
  id,
  store_name_bn,
  store_name_en,
  tagline_en,
  logo_url,
  contact_phone,
  contact_email,
  contact_address_bn,
  facebook_url,
  footer_text_bn,
  default_delivery_charge,
  inside_dhaka_charge,
  outside_dhaka_charge
)
values (
  1,
  'বুনন',
  'Bunon',
  'Every Thread Holds a Story.',
  '/images/bunon-logos1.jpg',
  '+880 1711-000000',
  'hello@bunonnbd.com',
  'বাড়ি ১৪, রোড ৬, ধানমন্ডি, ঢাকা-১২০৫',
  'https://www.facebook.com/bunonnbd',
  'বাংলার ঐতিহ্যবাহী তাঁত, জামদানি, সিল্ক ও হস্তশিল্পের প্রতিটি সুতোয় বোনা গল্প। সারা বাংলাদেশে নির্ভরযোগ্য ক্যাশ অন ডেলিভারি।',
  120,
  80,
  130
)
on conflict (id) do nothing;

insert into public.homepage_sections (section_key, title_bn, subtitle_bn, content_bn, is_enabled, sort_order)
values
  ('new_arrivals', 'নতুন কালেকশন', 'সদ্য তাঁত থেকে নামা বাছাইকৃত শাড়ি', null, true, 1),
  ('popular', 'জনপ্রিয় শাড়ি', 'ক্রেতাদের সবচেয়ে পছন্দের শাড়িসমূহ', null, true, 2),
  ('special_offers', 'বিশেষ অফার', 'সীমিত সময়ের জন্য বিশেষ মূল্যে শাড়ি', null, true, 3),
  ('festival', 'উৎসব কালেকশন', 'উৎসব ও বিশেষ আয়োজনের আভিজাত্য', null, true, 4),
  ('featured', 'বিশেষ বাছাই', 'আমাদের কারিগরদের অনন্য সৃষ্টি', null, true, 5),
  ('brand_story', 'আমাদের গল্প', 'প্রতিটি সুতোয় বোনা বাংলার ঐতিহ্য', 'বুনন বিশ্বাস করে একটি শাড়ি কেবল পোশাক নয়, এটি আমাদের শিকড়, কারিগরের শ্রম আর প্রজন্মের গল্পের ধারক। নারায়ণগঞ্জের জামদানি থেকে টাঙ্গাইলের তাঁত ও রাজশাহীর সিল্ক—প্রতিটি শাড়ি সরাসরি কারিগরদের হাত থেকে যত্নসহকারে বাছাই করে পৌঁছে দেওয়া হয় আপনার হাতে।', true, 6),
  ('promo_banner', 'হস্তশিল্প ও ঐতিহ্যের মেলবন্ধন', null, null, true, 7)
on conflict (section_key) do nothing;

insert into public.banners (placement, title_bn, subtitle_bn, cta_text_bn, cta_link, image_url, is_active, sort_order)
values
  (
    'hero',
    'বাংলার তাঁতে বোনা আভিজাত্যের গল্প',
    'জামদানি, টাঙ্গাইল সুতি, রাজশাহী সিল্ক ও হ্যান্ডলুম শাড়ির নিখুঁত সম্ভার—সারা দেশে ক্যাশ অন ডেলিভারি।',
    'শাড়ি দেখুন',
    '/shop',
    '/images/hero-saree.jpg',
    true,
    1
  ),
  (
    'promo',
    'উৎসবের সাজে খাঁটি দেশি বুনন',
    'কারিগরের হাতের নিপুণ কাজে তৈরি হ্যান্ডলুম ও ব্লক প্রিন্ট শাড়ি এখন এক ঠিকানায়।',
    'সকল কালেকশন দেখুন',
    '/shop',
    '/images/promo-saree.jpg',
    true,
    1
  );

insert into public.categories (name_bn, slug, description_bn, image_url, is_active, display_order)
values
  ('জামদানি শাড়ি', 'jamdani-saree', 'নারায়ণগঞ্জের কারিগরদের হাতে বোনা ঐতিহ্যবাহী ঢাকাই জামদানি।', '/images/saree-jamdani.jpg', true, 1),
  ('সুতি শাড়ি', 'cotton-saree', 'গরম ও প্রতিদিনের আরামদায়ক পরিধানের জন্য খাঁটি সুতি শাড়ি।', '/images/saree-cotton.jpg', true, 2),
  ('সিল্ক শাড়ি', 'silk-saree', 'উৎসব ও দাওয়াতের জন্য আভিজাত্যপূর্ণ রাজশাহী ও কাতান সিল্ক।', '/images/saree-silk.jpg', true, 3),
  ('হ্যান্ডলুম শাড়ি', 'handloom-saree', 'তাঁতে বোনা প্রাকৃতিক সুতার ইউনিক হ্যান্ডলুম শাড়ি।', '/images/saree-cotton.jpg', true, 4),
  ('ব্লক প্রিন্ট শাড়ি', 'block-print-saree', 'হাতে করা নিখুঁত কাঠের ব্লক ও নকশাদার শাড়ি।', '/images/saree-block.jpg', true, 5),
  ('নতুন কালেকশন', 'new-collection', 'নতুন মৌসুমের সদ্য সংযোজিত বিশেষ শাড়ি।', '/images/saree-jamdani.jpg', true, 6)
on conflict (slug) do nothing;

-- Demo Vendors (internal reference)
insert into public.vendors (name, phone, email, address, notes, is_active)
values
  ('রূপগঞ্জ জামদানি কুটির', '+880 1811-223344', 'rupganj@example.com', 'তারাবো, রূপগঞ্জ, নারায়ণগঞ্জ', 'ডেমো ভেন্ডর: হাতে বোনা জামদানি সরবরাহকারী', true),
  ('টাঙ্গাইল পাথরাইল তাঁত ঘর', '+880 1712-334455', null, 'পাথরাইল, দেলদুয়ার, টাঙ্গাইল', 'ডেমো ভেন্ডর: টাঙ্গাইল সুতি ও হ্যান্ডলুম', true),
  ('পদ্মা সিল্ক হাউস', '+880 1913-445566', 'padmasilk@example.com', 'সপুরা, রাজশাহী', 'ডেমো ভেন্ডর: রাজশাহী সিল্ক শাড়ি', true);

-- Demo Products (clearly marked for initial preview; admin can edit/archive anytime)
with cat as (
  select id, slug from public.categories
),
ven as (
  select id, name from public.vendors
),
inserted_products as (
  insert into public.products (
    name_bn, slug, sku, description_bn, fabric_bn, length_bn, blouse_piece_bn, color_bn, care_bn,
    regular_price, discount_price, stock_quantity, category_id, vendor_id,
    is_featured, is_new_arrival, is_popular, is_festival, is_active, is_archived
  )
  values
    (
      'ময়ূরপঙ্খী লাল ঢাকাই জামদানি',
      'moyurpankhi-red-dhakai-jamdani',
      'BN-JMD-001',
      'নারায়ণগঞ্জের দক্ষ কারিগরদের হাতে বোনা ৮৪ কাউন্টের খাঁটি সুতি-সিল্ক মিশ্রিত ঢাকাই জামদানি। সূক্ষ্ম ময়ূর ও পাতাবাহার মোটিফ শাড়িটিকে করেছে অনন্য। [ডেমো পণ্য]',
      '৮৪ কাউন্ট হাফ-সিল্ক জামদানি',
      '১২ হাত (৫.৫ মিটার)',
      'ব্লাউজ পিস নেই (ঐতিহ্যবাহী জামদানি)',
      'গাঢ় মেরুন ও সোনালি',
      'কেবল ড্রাই ক্লিন করুন; সরাসরি রোদে শুকাবেন না।',
      12500, 10800, 6,
      (select id from cat where slug = 'jamdani-saree'),
      (select id from ven where name = 'রূপগঞ্জ জামদানি কুটির'),
      true, true, true, true, true, false
    ),
    (
      'সোনালি বুটিদার আইভরি টাঙ্গাইল সুতি',
      'ivory-tangail-cotton-saree',
      'BN-CTN-002',
      'সারাদিনের আরাম ও স্নিগ্ধ লুকের জন্য টাঙ্গাইলের পাথরাইলের হাতে বোনা খাঁটি সুতি শাড়ি। [ডেমো পণ্য]',
      '১০০% খাঁটি টাঙ্গাইল সুতি',
      '১৩ হাত (ব্লাউজ পিসসহ)',
      'আলাদা ম্যাচিং ব্লাউজ পিস রয়েছে',
      'আইভরি ক্রিম ও মেরুন পাড়',
      'হালকা ডিটারজেন্টে হাতে ধোয়া যাবে; ছায়ায় শুকান।',
      2850, 2450, 14,
      (select id from cat where slug = 'cotton-saree'),
      (select id from ven where name = 'টাঙ্গাইল পাথরাইল তাঁত ঘর'),
      true, true, true, false, true, false
    ),
    (
      'নীলাম্বরী রাজশাহী মসলিন সিল্ক',
      'rajshahi-emerald-muslin-silk',
      'BN-SLK-003',
      'উৎসব ও দাওয়াতের জন্য আভিজাত্যপূর্ণ রাজশাহী সিল্কের শাড়ি, যার আঁচলে রয়েছে জরির নিখুঁত কাজ। [ডেমো পণ্য]',
      'খাঁটি রাজশাহী সিল্ক',
      '১২.৫ হাত',
      'ম্যাচিং সিল্ক ব্লাউজ পিস',
      'পান্না সবুজ ও অ্যান্টিক গোল্ড',
      'ড্রাই ক্লিন আবশ্যক।',
      9800, null, 5,
      (select id from cat where slug = 'silk-saree'),
      (select id from ven where name = 'পদ্মা সিল্ক হাউস'),
      true, false, true, true, true, false
    ),
    (
      'বকুলফুল ব্লাশ ব্লক প্রিন্ট শাড়ি',
      'bokul-blush-block-print-saree',
      'BN-BLK-004',
      'নরম ব্লাশ গোলাপি ও ক্রিম রঙের জমিনে হাতে করা কাঠের ব্লক প্রিন্টের শাড়ি। [ডেমো পণ্য]',
      'প্রিমিয়াম ভয়েল সুতি',
      '১৩ হাত',
      '১ গজ ম্যাচিং ব্লাউজ পিস',
      'মিউটেড ব্লাশ ও ক্রিম',
      'ঠান্ডা পানিতে আলাদা ধোবেন।',
      2200, 1890, 18,
      (select id from cat where slug = 'block-print-saree'),
      (select id from ven where name = 'টাঙ্গাইল পাথরাইল তাঁত ঘর'),
      false, true, true, false, true, false
    ),
    (
      'ধূসর-মেরুন চেক হ্যান্ডলুম শাড়ি',
      'charcoal-maroon-handloom-saree',
      'BN-HND-005',
      'ঐতিহ্যবাহী তাঁতের চেক ও টেম্পল বর্ডারে বোনা আরামদায়ক হ্যান্ডলুম শাড়ি। [ডেমো পণ্য]',
      'হাতে বোনা খাদি ও সুতি',
      '১৩ হাত',
      'ম্যাচিং ব্লাউজ পিস রয়েছে',
      'চারকোল কালো ও মেরুন',
      'হালকা হাতে ধুয়ে মাঝারি তাপে ইস্ত্রি করুন।',
      3200, 2750, 10,
      (select id from cat where slug = 'handloom-saree'),
      (select id from ven where name = 'টাঙ্গাইল পাথরাইল তাঁত ঘর'),
      true, false, false, false, true, false
    ),
    (
      'উৎসব পাড় কাতান-জামদানি ফিউশন',
      'utshob-katan-jamdani-fusion',
      'BN-JMD-006',
      'বিয়ে বা যেকোনো বিশেষ উৎসবের জন্য তৈরি সমৃদ্ধ পাড় ও আঁচলের জামদানি-কাতান ফিউশন শাড়ি। [ডেমো পণ্য]',
      'মসলিন সিল্ক ব্লেন্ড',
      '১২ হাত',
      'ব্লাউজ পিস রয়েছে',
      'রাজকীয় মেরুন',
      'কেবল ড্রাই ক্লিন করুন।',
      14500, 12900, 4,
      (select id from cat where slug = 'jamdani-saree'),
      (select id from ven where name = 'রূপগঞ্জ জামদানি কুটির'),
      true, true, false, true, true, false
    )
  on conflict (slug) do nothing
  returning id, slug, name_bn
)
insert into public.product_images (product_id, image_url, alt_text, is_primary, sort_order)
select
  id,
  case slug
    when 'moyurpankhi-red-dhakai-jamdani' then '/images/saree-jamdani.jpg'
    when 'ivory-tangail-cotton-saree' then '/images/saree-cotton.jpg'
    when 'rajshahi-emerald-muslin-silk' then '/images/saree-silk.jpg'
    when 'bokul-blush-block-print-saree' then '/images/saree-block.jpg'
    when 'charcoal-maroon-handloom-saree' then '/images/saree-cotton.jpg'
    else '/images/saree-jamdani.jpg'
  end,
  name_bn,
  true,
  0
from inserted_products;
