/* أثر — default content. Everything here can be changed from admin.html (stored in the browser)
   or exported from the admin as data/site.json and uploaded next to index.html. */
window.ATHAR_DEFAULTS = {
  version: 1,
  salon: {
    name: "أثر",
    tagline: "حلاقة تترك أثرًا",
    whatsapp: "07803908050",        /* main number: VIP, course, general contact */
    instagram: "",
    address: "",
    open: "10:00",                  /* booking slots are generated from these */
    close: "22:00",
    showHours: false,               /* show opening hours text in the footer */
    step: 60,                       /* minutes between slots */
    closedDays: [],                 /* 0 = Sunday ... 6 = Saturday */
    credit: ""
  },
  barbers: [
    { id: "fadl",    name: "فضل",       phone: "07803908050", title: "الحلاق الرئيسي", featured: true,  active: true, price: 15000, combo: 25000, photo: "" },
    { id: "ben-ali", name: "بن علي",    phone: "07870332931", title: "حلاق",           featured: false, active: true, price: 15000, photo: "" },
    { id: "m-omar",  name: "محمد عمر",  phone: "07819217778", title: "حلاق",           featured: false, active: true, price: 15000, photo: "" },
    { id: "m-jabbar",name: "محمد جبار", phone: "07822289689", title: "حلاق",           featured: false, active: true, price: 10000, photo: "" },
    { id: "maadi",   name: "مهدي حسن",  phone: "07880958746", title: "حلاق",           featured: false, active: true, price: 10000, photo: "" }
  ],
  services: [
    { id: "cut",   name: "قص شعر",       desc: "قصّة مرسومة على ملامحك، بالمقص أو الماكينة.", price: 0, perBarber: "price", duration: 30, icon: "scissors", active: true },
    { id: "beard", name: "حلاقة لحية",   desc: "تحديد وتشذيب بدقّة الموس.",                     price: 0, duration: 20, icon: "razor",    active: true },
    { id: "combo", name: "قص + لحية",    desc: "الباقة الكاملة مع حلاق واحد.",                   price: 0, perBarber: "combo", duration: 50, icon: "comb",     active: true },
    { id: "kids",  name: "قص أطفال",     desc: "قصّة هادئة وسريعة للصغار.",                      price: 0, duration: 25, icon: "kid",      active: true },
    { id: "color", name: "صبغ شعر ولحية", desc: "درجات طبيعية تدوم وتناسبك.",                    price: 0, duration: 60, icon: "drop",     active: true }
  ],
  vip: {
    active: true,
    title: "جلسة VIP على راحتك",
    text: "موعد مخصّص لك وحدك، وحلاق واحد يرافقك من أول القص لآخر لمسة. للمناسبات، وللي يحب يرتاح.",
    features: [
      "موعد خاص بعيدًا عن الزحمة",
      "الحلاق الرئيسي معك طول الجلسة",
      "تجهيز كامل: شعر ولحية وتنسيق نهائي",
      "حجز مسبق مضمون باليوم اللي تريده"
    ],
    barberId: "fadl"
  },
  course: {
    active: true,
    title: "دورة الحلاقة",
    text: "تدخل الدورة وتطلع بمهنة بيدك، وبشهادة معترف بها.",
    price: "300",
    unit: "ألف د.ع",
    months: 2,
    hours: "ساعتان يوميًا",
    time: "صباحية فقط",
    cert: "شهادة معترف بها عند التخرج",
    bonus: "إذا لم تتقن المهنة، نمنحك شهرًا إضافيًا مجانًا"
  }
};

/* sha256("athar|" + normalised password). The password itself is never stored in the code. */
window.ATHAR_PW_HASH = "";
