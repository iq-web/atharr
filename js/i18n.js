/* أثر — languages: Arabic (default), Kurdish Sorani, English.
   Static text in index.html carries data-i18n keys; app.js asks I.t() for the rest.
   Messages sent to the barbers on WhatsApp always stay in Arabic. */
(function () {
  "use strict";
  var LANGS = {
    ar:  { dir: "rtl", name: "العربية", short: "ع" },
    ckb: { dir: "rtl", name: "کوردی", short: "کو" },
    en:  { dir: "ltr", name: "English", short: "EN" }
  };

  var T = {
    ar: {
      "doc.title": "أثر | صالون حلاقة رجالي",
      "brand": "أثر",
      "nav.services": "الخدمات", "nav.barbers": "الحلاقون", "nav.vip": "VIP", "nav.course": "الدورة", "nav.how": "كيف تحجز",
      "nav.menu": "القائمة", "nav.home": "أثر", "nav.lang": "اللغة",
      "bookNow": "احجز الآن",
      "hero.eyebrow": "صالون حلاقة رجالي",
      "hero.l1": "حلاقة", "hero.l2": 'تترك <em class="calli">أثرًا</em>', "hero.aria": "حلاقة تترك أثرًا",
      "hero.lead": "دقّة في القص وهدوء في المكان. اختر حلاقك وموعدك، ويوصل حجزك على واتساب بثواني.",
      "hero.cta1": "احجز موعدك", "hero.cta2": "شوف الخدمات",
      "about.eyebrow": "عن أثر",
      "about.big": "الحلاقة عندنا ليست مجرد قصّة. هي تفصيل صغير يبقى على وجهك وفي ثقتك، وأثر لا يزول بعد ما تغادر الكرسي.",
      "facts.barbers": "حلاقين محترفين", "facts.services": "خدمات", "facts.course": "أشهر دورة معتمدة",
      "svc.h2": 'قائمة الخدمات',
      "svc.note": "سعر الحلاقة حسب الحلاق، وباقي الخدمات سعرها يتأكد على واتساب.",
      "svc.from": "من {p}", "svc.with": "{p} مع {n}", "svc.book": "احجز {n}",
      "team.eyebrow": "الفريق", "team.h2": 'اختر حلاقك', "team.lead": "كل حلاق له رقمه، وحجزك يوصله مباشرة.",
      "barber.cut": "حلاقة شعر", "barber.combo": "شعر + لحية", "barber.book": "احجز مع {n}", "barber.wa": "واتساب {n}",
      "vip.btn": "احجز جلسة VIP",
      "course.eyebrow": "الدورة", "course.fee": "قيمة الدورة", "course.btn": "سجّل بالدورة", "course.stub": "شهادة",
      "course.len2": "مدتها شهران", "course.len": "مدتها {n} أشهر", "course.month": "الشهر {n}", "course.bonus": "شهر هدية",
      "course.ord": ["الأول", "الثاني", "الثالث", "الرابع", "الخامس", "السادس"], "course.aria": "مدة الدورة",
      "how.eyebrow": "الحجز", "how.h2": 'ثلاث خطوات وخلصت',
      "how.s1t": "اختر", "how.s1p": "الخدمة والحلاق اللي تحب.",
      "how.s2t": "حدّد", "how.s2p": "اليوم والوقت المناسب لك.",
      "how.s3t": "أرسل", "how.s3p": "الحجز يكتمل عند وصول رسالتك على واتساب.",
      "how.cta": "ابدأ الحجز",
      "foot.contact": "تواصل مع حلاقك", "foot.default": "احجز موعدك عبر واتساب في أي وقت، ونرد عليك.",
      "foot.ig": "إنستغرام", "foot.hours": "الدوام من {o} إلى {c}",
      "marquee": ["حجز عبر واتساب", "دورة الحلاقة"],
      "intro.tag": "حلاقة تترك أثرًا", "intro.skip": "تخطّي",
      "bk.kicker": "احجز موعدك", "bk.close": "إغلاق", "bk.back": "رجوع", "bk.next": "التالي", "bk.send": "أرسل على واتساب",
      "bk.kick": ["الخدمات", "الحلاق", "اليوم", "الوقت", "التأكيد"],
      "bk.titles": ["اختر خدماتك", "اختر حلاقك", "اختر اليوم", "اختر الوقت", "بياناتك"],
      "bk.step": "الخطوة {n} من 5 · {k}", "bk.done": "تم تجهيز حجزك", "bk.ready": "جاهز",
      "bk.any": "أي حلاق متاح", "bk.anySub": "نختار لك الأقرب لوقتك",
      "bk.days": "اختر يوم من هذا الأسبوع", "bk.noSlots": "ما بقت مواعيد بهذا اليوم، اختر يومًا ثانيًا.",
      "bk.name": "الاسم", "bk.namePh": "اسمك الكريم", "bk.phone": "رقم الهاتف",
      "bk.service": "الخدمة", "bk.barber": "الحلاق", "bk.when": "الموعد", "bk.day": "اليوم", "bk.time": "الوقت",
      "bk.total": "الإجمالي", "bk.tbd": "يُحدّد عند التأكيد", "bk.ticket": "تذكرة الحجز",
      "bk.warn": "بعد الضغط على الزر يفتح واتساب برسالة جاهزة. <b>اضغط إرسال داخل واتساب</b>، لأن الحجز لا يُعتبر مؤكدًا إلا إذا وصلت رسالتك.",
      "bk.code": 'رقم حجزك <b dir="ltr">{c}</b>. إذا ما انفتح واتساب، اضغط الزر.',
      "bk.doneWarn": "الحجز لا يكتمل إلا بعد أن <b>تضغط إرسال</b> داخل واتساب. إذا رجعت بدون إرسال، افتح واتساب مرة ثانية وأرسل الرسالة.",
      "bk.reopen": "فتح واتساب مرة ثانية",
      "hint.name": "اكتب اسمك", "hint.phone": "رقم عراقي من 11 خانة، مثل 07801234567",
      "qf.vip": "جلسة VIP", "qf.course": "التسجيل بالدورة", "qf.date": "اليوم المناسب لك",
      "qf.note": "ملاحظات (اختياري)", "qf.notePhVip": "أي تفاصيل تحب نعرفها", "qf.notePhCourse": "اكتب أي سؤال عندك",
      "qf.foot": "الطلب يكتمل عند إرسال الرسالة على واتساب.", "qf.toast": "اضغط إرسال داخل واتساب حتى يكتمل طلبك",
      "days": ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
      "ampm": ["ص", "م"], "money": "{n} ألف د.ع", "moneyFull": "{n} د.ع"
    },
    ckb: {
      "doc.title": "ئەسەر | سالۆنی سەرتاشی پیاوان",
      "brand": "ئەسەر",
      "nav.services": "خزمەتگوزارییەکان", "nav.barbers": "سەرتاشەکان", "nav.vip": "VIP", "nav.course": "خول", "nav.how": "چۆن نۆرە دەگریت",
      "nav.menu": "لیست", "nav.home": "ئەسەر", "nav.lang": "زمان",
      "bookNow": "ئێستا نۆرە بگرە",
      "hero.eyebrow": "سالۆنی سەرتاشی پیاوان",
      "hero.l1": "سەرتاشییەک", "hero.l2": 'کە <em class="calli">شوێنەوار</em> دەهێڵێت', "hero.aria": "سەرتاشییەک کە شوێنەوار دەهێڵێت",
      "hero.lead": "وردی لە بڕین و ئارامی لە شوێن. سەرتاش و کاتەکەت هەڵبژێرە، نۆرەکەت لە چەند چرکەیەکدا بە واتساپ دەگات.",
      "hero.cta1": "نۆرەکەت بگرە", "hero.cta2": "خزمەتگوزارییەکان ببینە",
      "about.eyebrow": "دەربارەی ئەسەر",
      "about.big": "سەرتاشی لای ئێمە تەنها بڕینێک نییە. وردەکارییەکی بچووکە کە لەسەر ڕووخسارت و لە متمانەتدا دەمێنێتەوە، شوێنەوارێک کە دوای هەستانت لە کورسییەکە کاڵ نابێتەوە.",
      "facts.barbers": "سەرتاشی شارەزا", "facts.services": "خزمەتگوزاری", "facts.course": "مانگ خولی بڕوانامەدار",
      "svc.h2": 'لیستی خزمەتگوزارییەکان',
      "svc.note": "نرخی سەرتاشین بەپێی سەرتاشەکەیە، نرخی خزمەتگوزارییەکانی تر لە واتساپ دەگوترێت.",
      "svc.from": "سەرەتا {p}", "svc.with": "{p} لای {n}", "svc.book": "نۆرە بگرە بۆ {n}",
      "team.eyebrow": "تیمەکە", "team.h2": 'سەرتاشەکەت هەڵبژێرە', "team.lead": "هەر سەرتاشێک ژمارەی خۆی هەیە، نۆرەکەت ڕاستەوخۆ پێی دەگات.",
      "barber.cut": "سەرتاشین", "barber.combo": "قژ + ڕیش", "barber.book": "نۆرە لای {n}", "barber.wa": "واتساپی {n}",
      "vip.btn": "دانیشتنی VIP بگرە",
      "course.eyebrow": "خول", "course.fee": "نرخی خول", "course.btn": "خۆت تۆمار بکە", "course.stub": "بڕوانامە",
      "course.len2": "ماوەکەی دوو مانگە", "course.len": "ماوەکەی {n} مانگە", "course.month": "مانگی {n}", "course.bonus": "مانگێکی دیاری",
      "course.ord": ["یەکەم", "دووەم", "سێیەم", "چوارەم", "پێنجەم", "شەشەم"], "course.aria": "ماوەی خول",
      "how.eyebrow": "نۆرەگرتن", "how.h2": 'سێ هەنگاو و تەواو',
      "how.s1t": "هەڵبژێرە", "how.s1p": "خزمەتگوزاری و سەرتاشی دڵخوازت.",
      "how.s2t": "دیاری بکە", "how.s2p": "ئەو ڕۆژ و کاتەی بۆت گونجاوە.",
      "how.s3t": "بنێرە", "how.s3p": "نۆرەکەت تەواو دەبێت کاتێک نامەکەت لە واتساپ دەگات.",
      "how.cta": "دەست بکە بە نۆرەگرتن",
      "foot.contact": "پەیوەندی بە سەرتاشەکەتەوە بکە", "foot.default": "هەر کاتێک بە واتساپ نۆرە بگرە، وەڵامت دەدەینەوە.",
      "foot.ig": "ئینستاگرام", "foot.hours": "کاتی کار لە {o} تا {c}",
      "marquee": ["نۆرەگرتن بە واتساپ", "خولی سەرتاشی"],
      "intro.tag": "سەرتاشییەک کە شوێنەوار دەهێڵێت", "intro.skip": "تێپەڕاندن",
      "bk.kicker": "نۆرەکەت بگرە", "bk.close": "داخستن", "bk.back": "گەڕانەوە", "bk.next": "دواتر", "bk.send": "بە واتساپ بینێرە",
      "bk.kick": ["خزمەتگوزاری", "سەرتاش", "ڕۆژ", "کات", "پشتڕاستکردنەوە"],
      "bk.titles": ["خزمەتگوزارییەکانت هەڵبژێرە", "سەرتاشەکەت هەڵبژێرە", "ڕۆژەکە هەڵبژێرە", "کاتەکە هەڵبژێرە", "زانیارییەکانت"],
      "bk.step": "هەنگاوی {n} لە 5 · {k}", "bk.done": "نۆرەکەت ئامادەیە", "bk.ready": "ئامادە",
      "bk.any": "هەر سەرتاشێکی بەردەست", "bk.anySub": "نزیکترینی کاتەکەت بۆت هەڵدەبژێرین",
      "bk.days": "ڕۆژێک لەم هەفتەیە هەڵبژێرە", "bk.noSlots": "لەم ڕۆژەدا کات نەماوە، ڕۆژێکی تر هەڵبژێرە.",
      "bk.name": "ناو", "bk.namePh": "ناوت", "bk.phone": "ژمارەی مۆبایل",
      "bk.service": "خزمەتگوزاری", "bk.barber": "سەرتاش", "bk.when": "کات", "bk.day": "ڕۆژ", "bk.time": "کاتژمێر",
      "bk.total": "کۆی گشتی", "bk.tbd": "لە واتساپ دیاری دەکرێت", "bk.ticket": "پسوولەی نۆرە",
      "bk.warn": "دوای پەنجەنان بە دوگمەکە، واتساپ بە نامەیەکی ئامادەوە دەکرێتەوە. <b>لە ناو واتساپ پەنجە بە ناردن بنێ</b>، چونکە نۆرەکە تەنها دوای گەیشتنی نامەکەت پشتڕاست دەبێتەوە.",
      "bk.code": 'ژمارەی نۆرەکەت <b dir="ltr">{c}</b>. ئەگەر واتساپ نەکرایەوە، پەنجە بە دوگمەکە بنێ.',
      "bk.doneWarn": "نۆرەکە تەنها دوای ئەوە تەواو دەبێت کە لە واتساپ <b>پەنجە بە ناردن دەنێیت</b>. ئەگەر بێ ناردن گەڕایتەوە، دووبارە واتساپ بکەرەوە و نامەکە بنێرە.",
      "bk.reopen": "دووبارە واتساپ بکەرەوە",
      "hint.name": "ناوت بنووسە", "hint.phone": "ژمارەیەکی عێراقی 11 ژمارەیی، وەک 07801234567",
      "qf.vip": "دانیشتنی VIP", "qf.course": "تۆمارکردن لە خول", "qf.date": "ڕۆژی گونجاو بۆت",
      "qf.note": "تێبینی (ئارەزوومەندانە)", "qf.notePhVip": "هەر وردەکارییەک کە حەز دەکەیت بیزانین", "qf.notePhCourse": "هەر پرسیارێکت هەیە بینووسە",
      "qf.foot": "داواکارییەکە بە ناردنی نامە لە واتساپ تەواو دەبێت.", "qf.toast": "لە واتساپ پەنجە بە ناردن بنێ تا داواکارییەکەت تەواو بێت",
      "days": ["یەکشەممە", "دووشەممە", "سێشەممە", "چوارشەممە", "پێنجشەممە", "هەینی", "شەممە"],
      "ampm": ["پ.ن", "د.ن"], "money": "{n} هەزار دینار", "moneyFull": "{n} دینار"
    },
    en: {
      "doc.title": "Athar | Men's Barbershop",
      "brand": "Athar",
      "nav.services": "Services", "nav.barbers": "Barbers", "nav.vip": "VIP", "nav.course": "Course", "nav.how": "How to book",
      "nav.menu": "Menu", "nav.home": "Athar", "nav.lang": "Language",
      "bookNow": "Book now",
      "hero.eyebrow": "Men's barbershop",
      "hero.l1": "A cut that", "hero.l2": 'leaves <em class="calli">a mark</em>', "hero.aria": "A cut that leaves a mark",
      "hero.lead": "Precision in every cut, calm in every visit. Pick your barber and your time, and your booking reaches WhatsApp in seconds.",
      "hero.cta1": "Book your visit", "hero.cta2": "See services",
      "about.eyebrow": "About Athar",
      "about.big": "A haircut here is more than a cut. It's a small detail that stays on your face and in your confidence, a mark that lasts long after you leave the chair.",
      "facts.barbers": "Skilled barbers", "facts.services": "Services", "facts.course": "Months of certified training",
      "svc.h2": 'Our services',
      "svc.note": "Haircut prices depend on the barber. Other services are confirmed on WhatsApp.",
      "svc.from": "from {p}", "svc.with": "{p} with {n}", "svc.book": "Book {n}",
      "team.eyebrow": "The team", "team.h2": 'Choose your barber', "team.lead": "Every barber has his own number, and your booking goes straight to him.",
      "barber.cut": "Haircut", "barber.combo": "Hair + beard", "barber.book": "Book with {n}", "barber.wa": "WhatsApp {n}",
      "vip.btn": "Book a VIP session",
      "course.eyebrow": "Course", "course.fee": "Course fee", "course.btn": "Enroll now", "course.stub": "Certificate",
      "course.len2": "Two months long", "course.len": "{n} months long", "course.month": "Month {n}", "course.bonus": "Bonus month",
      "course.ord": ["one", "two", "three", "four", "five", "six"], "course.aria": "Course length",
      "how.eyebrow": "Booking", "how.h2": 'Three steps, done',
      "how.s1t": "Choose", "how.s1p": "The service and the barber you like.",
      "how.s2t": "Pick", "how.s2p": "The day and time that suit you.",
      "how.s3t": "Send", "how.s3p": "Your booking is complete once your WhatsApp message arrives.",
      "how.cta": "Start booking",
      "foot.contact": "Contact your barber", "foot.default": "Book on WhatsApp anytime and we'll get back to you.",
      "foot.ig": "Instagram", "foot.hours": "Open {o} to {c}",
      "marquee": ["Book on WhatsApp", "Barber course"],
      "intro.tag": "A cut that leaves a mark", "intro.skip": "Skip",
      "bk.kicker": "Book your visit", "bk.close": "Close", "bk.back": "Back", "bk.next": "Next", "bk.send": "Send on WhatsApp",
      "bk.kick": ["Service", "Barber", "Day", "Time", "Confirm"],
      "bk.titles": ["Choose your services", "Choose your barber", "Pick a day", "Pick a time", "Your details"],
      "bk.step": "Step {n} of 5 · {k}", "bk.done": "Your booking is ready", "bk.ready": "Ready",
      "bk.any": "Any available barber", "bk.anySub": "We'll pick whoever fits your time",
      "bk.days": "Pick a day this week", "bk.noSlots": "No times left that day. Pick another one.",
      "bk.name": "Name", "bk.namePh": "Your name", "bk.phone": "Phone number",
      "bk.service": "Service", "bk.barber": "Barber", "bk.when": "When", "bk.day": "Day", "bk.time": "Time",
      "bk.total": "Total", "bk.tbd": "Confirmed on WhatsApp", "bk.ticket": "Booking ticket",
      "bk.warn": "WhatsApp opens with a ready message. <b>Tap send inside WhatsApp</b>: your booking is only confirmed once your message arrives.",
      "bk.code": "Your booking code is <b>{c}</b>. If WhatsApp didn't open, tap the button.",
      "bk.doneWarn": "The booking is complete only after you <b>tap send</b> in WhatsApp. If you came back without sending, open WhatsApp again and send the message.",
      "bk.reopen": "Open WhatsApp again",
      "hint.name": "Enter your name", "hint.phone": "An 11-digit Iraqi number, e.g. 07801234567",
      "qf.vip": "VIP session", "qf.course": "Course enrollment", "qf.date": "Preferred date",
      "qf.note": "Notes (optional)", "qf.notePhVip": "Anything we should know", "qf.notePhCourse": "Any questions?",
      "qf.foot": "Your request is complete once you send the WhatsApp message.", "qf.toast": "Tap send in WhatsApp to complete your request",
      "days": ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      "ampm": ["AM", "PM"], "money": "{n}K IQD", "moneyFull": "{n} IQD"
    }
  };

  /* translations of the default content (services, barbers, VIP, course) */
  var C = {
    ckb: {
      svc: {
        cut:   { name: "بڕینی قژ", desc: "قژبڕینێک کە لەگەڵ ڕووخسارت دەگونجێت، بە مقەست یان مەکینە." },
        beard: { name: "ڕیش چاککردن", desc: "دیاریکردن و ڕێکخستنی ڕیش بە وردی گوێزان." },
        combo: { name: "قژ + ڕیش", desc: "پاکێجی تەواو لەگەڵ یەک سەرتاش." },
        kids:  { name: "قژبڕینی منداڵان", desc: "قژبڕینێکی ئارام و خێرا بۆ منداڵان." },
        color: { name: "ڕەنگکردنی قژ و ڕیش", desc: "ڕەنگی سروشتی کە دەمێنێتەوە و لێت دێت." }
      },
      barber: { "fadl": "فەزڵ", "ben-ali": "بن عەلی", "m-omar": "محەمەد عومەر", "m-jabbar": "محەمەد جەبار", "maadi": "مەهدی حەسەن" },
      title: { "الحلاق الرئيسي": "سەرتاشی سەرەکی", "حلاق": "سەرتاش", "الرئيسي": "سەرەکی" },
      vip: {
        title: "دانیشتنی VIP بە ئارەزووی خۆت",
        text: "کاتێکی تایبەت تەنها بۆ تۆ، و یەک سەرتاش لە سەرەتای بڕینەوە تا دوا دەستلێدان لەگەڵتە. بۆ بۆنەکان، و بۆ ئەوەی حەز بە ئارامی دەکات.",
        features: ["کاتێکی تایبەت دوور لە قەرەباڵغی", "سەرتاشی سەرەکی بە درێژایی دانیشتنەکە لەگەڵتە", "ئامادەکاری تەواو: قژ و ڕیش و ڕێکخستنی کۆتایی", "نۆرەی پێشوەختەی دڵنیا بۆ ئەو ڕۆژەی دەتەوێت"]
      },
      course: {
        title: "خولی سەرتاشی", text: "دێیتە ناو خولەکە و بە پیشەیەکی دەستی و بڕوانامەیەکی دانپێدانراو دەردەچیت.",
        unit: "هەزار دینار", hours: "ڕۆژانە دوو کاتژمێر", time: "تەنها بەیانیان", cert: "بڕوانامەی دانپێدانراو لە کۆتاییدا",
        bonus: "ئەگەر پیشەکەت باش فێر نەبوویت، مانگێکی زیادە بە خۆڕایی دەتدەینێ"
      }
    },
    en: {
      svc: {
        cut:   { name: "Haircut", desc: "A cut shaped to your features, with scissors or clippers." },
        beard: { name: "Beard trim", desc: "Clean lines and shaping with a straight razor." },
        combo: { name: "Hair + beard", desc: "The full package with one barber." },
        kids:  { name: "Kids' cut", desc: "A calm, quick cut for the little ones." },
        color: { name: "Hair & beard color", desc: "Natural shades that last and suit you." }
      },
      barber: { "fadl": "Fadl", "ben-ali": "Ben Ali", "m-omar": "Mohammed Omar", "m-jabbar": "Mohammed Jabbar", "maadi": "Mahdi Hassan" },
      title: { "الحلاق الرئيسي": "Head barber", "حلاق": "Barber", "الرئيسي": "Head barber" },
      vip: {
        title: "A VIP session, on your terms",
        text: "A slot reserved just for you, with one barber from the first cut to the final touch. For special occasions, or simply when you want to take it easy.",
        features: ["A private slot away from the crowd", "The head barber with you the whole session", "Full grooming: hair, beard and final styling", "A guaranteed booking on the day you want"]
      },
      course: {
        title: "Barber course", text: "Join the course and leave with a trade in your hands and a recognized certificate.",
        unit: "thousand IQD", hours: "Two hours a day", time: "Mornings only", cert: "Recognized certificate on graduation",
        bonus: "If you haven't mastered the craft, we give you an extra month for free"
      }
    }
  };

  function pick() {
    var q = (location.search.match(/[?&]lang=(ar|ckb|en)\b/) || [])[1];
    var s = null; try { s = localStorage.getItem("athar.lang"); } catch (e) {}
    return q || (LANGS[s] ? s : "ar");
  }
  var lang = pick(), D = window.ATHAR_DEFAULTS || {};

  function fill(str, v) { return String(str).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] != null ? v[k] : m; }); }
  function t(key, v) { var x = T[lang][key]; if (x == null) x = T.ar[key]; return typeof x === "string" ? fill(x, v) : x; }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  /* use a translation only while the Arabic text is still the default one, so admin edits never show a stale translation */
  function svc(s, f) {
    if (lang === "ar" || !s) return s && s[f];
    var c = C[lang].svc[s.id], d = (D.services || []).filter(function (x) { return x.id === s.id; })[0];
    return c && c[f] && d && d[f] === s[f] ? c[f] : s[f];
  }
  function barber(b) {
    if (lang === "ar" || !b) return b && b.name;
    var c = C[lang].barber[b.id], d = (D.barbers || []).filter(function (x) { return x.id === b.id; })[0];
    return c && d && d.name === b.name ? c : b.name;
  }
  function title(s) { return lang === "ar" ? s : (C[lang].title[s] || s); }
  function block(kind, f, val) {
    if (lang === "ar") return val;
    var c = C[lang][kind] && C[lang][kind][f], d = D[kind] && D[kind][f];
    return c != null && same(d, val) ? c : val;
  }
  function money(n) {
    n = Number(n) || 0; if (!n) return "";
    var k = n / 1000;
    if (n % 1000 !== 0) return t("moneyFull", { n: n.toLocaleString("en-US") });
    return lang === "ar" && k >= 3 && k <= 10 ? k + " آلاف د.ع" : t("money", { n: k.toLocaleString("en-US") });
  }
  function time(hm) {
    var p = hm.split(":"), h = +p[0], ap = t("ampm")[h >= 12 ? 1 : 0]; h = h % 12 || 12;
    return { t: h + ":" + p[1], ap: ap, full: lang === "en" ? h + ":" + p[1] + " " + ap : h + ":" + p[1] + " " + ap };
  }

  function apply() {
    var root = document.documentElement, L = LANGS[lang];
    root.lang = lang; root.dir = L.dir; root.setAttribute("data-lang", lang);
    document.title = t("doc.title");
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-html]"), function (el) { el.innerHTML = t(el.getAttribute("data-i18n-html")); });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (el) { el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria"))); });
    Array.prototype.forEach.call(document.querySelectorAll(".lang"), function (box) {
      box.innerHTML = Object.keys(LANGS).map(function (k) {
        return '<button type="button" data-lang="' + k + '" lang="' + k + '" aria-pressed="' + (k === lang) + '" title="' + LANGS[k].name + '"><span class="l-full">' + LANGS[k].name + '</span><span class="l-short" aria-hidden="true">' + LANGS[k].short + "</span></button>";
      }).join("");
    });
  }
  function set(l) {
    if (!LANGS[l] || l === lang) return;
    try { localStorage.setItem("athar.lang", l); sessionStorage.setItem("athar.seen", "1"); } catch (e) {}
    var u = location.pathname + location.search.replace(/([?&])lang=\w+&?/, "$1").replace(/[?&]$/, "") + location.hash;
    location.replace(u);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".lang [data-lang]");
    if (b) { e.preventDefault(); set(b.getAttribute("data-lang")); }
  });

  window.ATHAR_I18N = { lang: lang, dir: LANGS[lang].dir, t: t, svc: svc, barber: barber, title: title, block: block, money: money, time: time, apply: apply, set: set, days: function () { return t("days"); } };
  window.ATHAR_T = { money: money };
  apply();
})();
