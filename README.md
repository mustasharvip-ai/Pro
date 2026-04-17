<div align="center">

# 🚀 مستشاري نيكسوس

### منصة الاستشارات المهنية العربية الأولى
**حيث تتحول المعرفة إلى اقتصاد**

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square)
![Firebase](https://img.shields.io/badge/Firebase-12-orange?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square)
![Tailwind](https://img.shields.io/badge/Tailwind-4-cyan?style=flat-square)

</div>

---

## ✨ الميزات

| الميزة | الوصف |
|---|---|
| 🧑‍💼 نظام الخبراء | ملفات شخصية، تخصصات، تقييمات، حجز فوري |
| 💬 الاستشارات | نصية وصوتية وفيديو مع تايمر وبوت مرافق ذكي |
| 📱 الريلز | فيديوهات قصيرة بتجربة TikTok مع تشغيل تلقائي |
| 📝 الفيد | منشورات مع إعجابات وتعليقات فورية |
| 💰 المحفظة | عملة NEX — إيداع، سحب، معاملات |
| 🤖 الذكاء الاصطناعي | بوت Gemini دائم + بوت مرافق للجلسات |
| 🔔 الإشعارات | فورية: إعجابات، تعليقات، جلسات، إيداعات |
| 👑 غرفة العمليات | لوحة مالك متكاملة بنظام أوامر نصية |
| 📊 التليمتري | تتبع سلوك المستخدمين في Firestore |

---

## 🚀 تشغيل المشروع

```bash
# 1. ثبّت الحزم
npm install

# 2. شغّل (ملف .env.local موجود مسبقاً)
npm run dev
```

افتح: **http://localhost:3000**

---

## 🔑 متغيرات البيئة (.env.local)

```env
NEXT_PUBLIC_GEMINI_API_KEY=مفتاحك
GEMINI_API_KEY=مفتاحك
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIRESTORE_DATABASE_ID=...
```

---

## 👑 إنشاء أول مالك

1. سجّل بأي بريد عبر الموقع
2. افتح [Firebase Console](https://console.firebase.google.com) → Firestore → `users`
3. ابحث عن مستندك وغيّر `role` إلى `admin_owner`
4. ادخل على `/admin` من الموقع

## 🎮 أوامر غرفة العمليات

```
حظر @username          — حظر مستخدم
رفع حظر @username      — رفع الحظر
ترقية @username        — ترقية إلى خبير
حذف منشور [postID]    — حذف منشور
موافقة إيداع [reqID]  — اعتماد طلب إيداع
إشعار "النص"          — إرسال إشعار عام
رصيد @username 100    — منح رصيد NEX
```

---

## 🚀 النشر على Vercel

```bash
# 1. ارفع على GitHub
git init && git add . && git commit -m "🚀 initial"
git remote add origin https://github.com/YOUR/repo.git
git push -u origin main

# 2. اربط Vercel
# vercel.com → New Project → Import GitHub repo
# أضف متغيرات البيئة من .env.local
# اضغط Deploy ✅
```

---

## 🏗️ هيكل المشروع

```
app/                    # صفحات Next.js
├── page.tsx           # الرئيسية (Feed + Reels)
├── experts/           # قائمة الخبراء
├── expert/[id]/       # صفحة الخبير
├── profile/[id]/      # الملف الشخصي
├── wallet/            # المحفظة
├── reels/             # الريلز
├── consultations/     # الاستشارات
├── login/             # تسجيل الدخول
├── register/          # إنشاء حساب
└── admin/             # غرفة العمليات

components/            # مكونات قابلة للإعادة
├── Navigation.tsx     # شريط التنقل الكامل
├── AIAssistant.tsx    # البوت الذكي
├── PostCard.tsx       # بطاقة المنشور
├── CommentSection.tsx # التعليقات
├── VideoCard.tsx      # بطاقة الفيديو
├── NotificationBell.tsx # الإشعارات
└── SessionCompanionBot.tsx # بوت الجلسة

context/
└── AuthContext.tsx    # نظام المصادقة

telemetry/
└── TelemetryProvider.tsx # تتبع الأحداث

utils/
├── ownerBotCommands.ts # أوامر المالك
├── checkpoints.ts     # نقاط الحفظ
└── selfHealing.ts     # حماية الأخطاء
```

---

<div align="center">
Made with ❤️ for the Arab world
</div>
