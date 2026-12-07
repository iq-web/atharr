# موقع أثر

افتح `index.html` للموقع و`admin.html` للوحة الإدارة. كلاهما يشتغل بالضغط المزدوج بدون سيرفر.

## الدخول للإدارة
كلمة المرور عند صاحب الموقع (لا تُكتب هنا). تتغير من الإعدادات.

> لا ترفع هذا الملف للاستضافة، ارفع فقط index.html وadmin.html والمجلدات.

## نشر التعديلات لكل الزبائن
التعديلات من لوحة الإدارة تُحفظ في متصفحك وتظهر فورًا عندك. ليشوفها الجميع:
1. من نظرة عامة اضغط «تصدير الملف».
2. ارفع `site.json` داخل مجلد `data` بجانب `index.html` على الاستضافة.

## حدود يجب معرفتها
- كلمة المرور محمية داخل المتصفح فقط، تمنع الفضول لكنها ليست حماية خوادم.
- سجل الحجوزات في الإدارة يعرض حجوزات هذا الجهاز فقط. المرجع الحقيقي هو رسائل واتساب.
- للحصول على سجل مركزي وحماية حقيقية نربط الموقع بـ Supabase.

## البنية
- `js/data.js` المحتوى الافتراضي (خدمات، حلاقين، VIP، دورة، إعدادات)
- `js/store.js` طبقة البيانات والباسورد
- `js/app.js` الموقع: الانتصاص، الشعار 3D، الحجز
- `js/admin.js` لوحة الإدارة
- `js/vendor.js` GSAP + ScrollTrigger + Lenis (من مشروع LD)
- الخطوط: El Messiri، Aref Ruqaa، Reem Kufi، IBM Plex Arabic، Instrument Serif (كلها SIL OFL)

## Supabase

The site is connected to the Supabase project `athar-barbershop` (settings in `js/config.js`).

- `site_content`: one row holding the salon, barbers, services and course. Anyone can read it; only admins can edit it.
- `bookings`: visitors can only add bookings; admins read, change status and delete.
- `admins`: the Supabase Auth accounts allowed into the admin panel.

To add an admin: Authentication > Users > Add user (email + password), then in the SQL editor:

    insert into public.admins (user_id) select id from auth.users where email = 'the-email';

Delete `js/config.js` contents (empty `url`) to run the site without a server again.
