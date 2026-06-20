# ⚕ DMED — Medical Records Management System

Klinika uchun professional, rolga asoslangan tibbiy yozuvlar boshqaruv tizimi.
Uchta rol — **Administrator**, **Klinitsist (Shifokor)**, **Qabulxona xodimi** — har biri
**alohida dashboard, alohida navigatsiya, alohida ranglar, alohida UX oqimi va alohida ruxsatlar** bilan.

---

## 🚀 Ishga tushirish

Talab: **Node.js ≥ 18** (loyiha Node 26 da sinovdan o'tgan). Tashqi ma'lumotlar bazasi serveri **kerak emas** —
ichki `node:sqlite` ishlatiladi, ma'lumotlar `backend/data/dmed.db` faylida saqlanadi.

### 1-terminal — Backend (API)
```bash
cd backend
npm install
npm start          # http://localhost:4000/api
```
Birinchi ishga tushishda baza avtomatik yaratiladi va **haqiqiy demo ma'lumotlar** bilan to'ldiriladi
(36 bemor, 4 shifokor, tashxislar, bugungi navbatlar, audit yozuvlari).

### 2-terminal — Frontend (Web)
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```
Brauzerda **http://localhost:5173** ni oching.

> Yoki bitta buyruq bilan: loyiha ildizida `./start.sh` (ikkala serverni ham ishga tushiradi).

---

## 🔑 Demo hisoblar

Login sahifasida rol kartochkasini bossangiz, ma'lumotlar avtomatik to'ladi.

| Rol | Login | Parol |
|-----|-------|-------|
| **Administrator** | `admin` | `Admin@123` |
| **Klinitsist** | `dr.madina` | `Doctor@123` |
| **Qabulxona** | `reception` | `Reception@123` |
| **Bemor (portal)** | `bemor` | `Bemor@123` |

Boshqa shifokorlar: `dr.sardor`, `dr.nilufar`, `dr.bobur` (parol: `Doctor@123`).
Yangi bemor hisoblari qabulxona registratsiya formasida ("portal hisobi yaratish" belgilab) ochiladi.

---

## 🧭 Har bir rol — alohida tajriba

| | **Administrator** | **Klinitsist** | **Qabulxona** | **Bemor** |
|---|---|---|---|---|
| **Layout** | Qorong'u chap sidebar | Yuqori app-bar (tabs) | Chap ikonali rail | Iliq pill-navigatsiya |
| **Rang** | Indigo / slate | Teal / emerald | Ko'k / binafsha | Violet / rose (shaxsiy) |
| **Fokus** | Statistika, monitoring, audit | Bemorlar va tashxislar | Registratsiya va navbat | O'z sog'lig'i |
| **Asosiy vidjetlar** | KPI, grafiklar, audit jurnali, tizim holati | Bugungi jadval, og'ir holatlar, tashxis feed | Kanban navbat tablosi, shifokorlar yuklamasi, tezkor forma | Keyingi qabul, faol tashxislar, tibbiy tarix |

> **Bemor portali** qat'iy izolyatsiya qilingan: bemor **faqat o'zining** yozuvlarini ko'radi va hech bir staff-endpoint'ga kira olmaydi (barchasi backendda `403`).

---

## 🔐 Xavfsizlik

- **JWT** — qisqa muddatli access token (15 daq) + **refresh token** (httpOnly, secure cookie)
- **Token rotatsiyasi** va qayta ishlatishni aniqlash (reuse detection → barcha sessiyalarni bekor qilish)
- **bcrypt** parol hashlash (12 round) + parol siyosati
- **RBAC** — markaziy ruxsatlar matritsasi, har bir API endpoint backendda qayta tekshiriladi
- **CSRF** himoyasi (double-submit cookie)
- **Helmet** xavfsizlik sarlavhalari, **CORS** credentials bilan
- **Rate limiting** (umumiy + login uchun qattiqroq brute-force himoyasi)
- **Zod** input validatsiyasi + parametrlangan SQL (SQL-injection himoyasi)
- Access token faqat xotirada (localStorage'da emas → XSS-xavfsiz)
- **Audit log** — barcha muhim amallar va ruxsat rad etishlari qayd etiladi

---

## 🏗 Arxitektura

```
dmed/
├── backend/                 # Express + node:sqlite REST API
│   └── src/
│       ├── config/          # env, db ulanishi, ruxsatlar matritsasi
│       ├── db/              # schema, seed, reset
│       ├── middleware/      # auth, rbac, csrf, rate-limit, validate, errors
│       ├── controllers/     # biznes-logika (auth, patient, diagnosis, ...)
│       ├── routes/          # API marshrutlari
│       ├── services/        # audit xizmati
│       └── utils/           # jwt, password, validators (zod), ApiError
└── frontend/                # React + Vite SPA
    └── src/
        ├── api/             # axios klient (auto-refresh, csrf) + endpointlar
        ├── context/         # AuthContext
        ├── components/      # umumiy UI (Modal, Toast, Badge, ...)
        ├── layouts/         # AdminLayout, ClinicianLayout, ReceptionLayout
        ├── pages/           # admin/ clinician/ reception/ — rolga oid sahifalar
        └── styles/          # global.css + themes.css (3 ta tema)
```

---

## 🛠 Foydali buyruqlar

```bash
# Backend
npm run seed            # demo ma'lumotlarni qayta yozish (--force bilan tozalab)
npm run db:reset        # bazani butunlay tozalab qayta yaratish

# Frontend
npm run build           # production build
```

---

## ✨ Asosiy funksiyalar

- Bemorlarni ro'yxatga olish, qidirish, filtrlash, sahifalash
- Tibbiy **timeline** (tashxislar + qabullar xronologik)
- ICD-10 tashxislar (og'irlik darajasi, holat)
- **Appointment** boshqaruvi va **jonli navbat** (kanban: rejada → navbatda → qabulda → yakunlangan)
- Shifokorlar yuklamasi tablosi
- Foydalanuvchilarni boshqarish (yaratish, tahrirlash, bloklash)
- To'liq audit jurnali va tizim monitoringi
- Grafiklar: bemorlar o'sishi, tashxislar og'irligi, faollik
