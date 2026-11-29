# Admin panel: Ofis (3D bino) + Dashboard + AI agentlar — dizayn

> Sana: 2026-11-30 · Asoschi qarorlari (Q&A, 2026-11-30): admin = faqat asoschi; ertalabki raqamlar = daromad, yangi foydalanuvchilar, videolar, AI xarajati va marja; **ikkita admin ko'rinishi** (3D bino va professional dashboard) bir xil ma'lumot va bir xil amallar bilan; loyihani iloji boricha **AI agentlar o'zi boshqaradi**, har agentga professional rol va tizim prompti; server hozircha yo'q (tunnel).

## 1. Asosiy g'oya
Bitta "miya" (API) — ikkita "yuz":
- **Ofis** `/admin/office`: 3 qavatli 3D bino (`docs/design/ai-office-bino` dan ko'chiriladi). Agentlar haqiqiy ishni bajaradi, natijani kotibga olib boradi, kotib boshliqqa xulosa beradi.
- **Dashboard** `/admin`: tez ishlash uchun professional jadval va grafiklar (Stitch "Craft & Commerce" uslubi).
Ikkalasi ham `/admin/*` API dan o'qiydi va bir xil amallarni chaqiradi. Bino ichida "Tasdiqlash" bosilsa, dashboard'da ham tasdiqlangan bo'ladi (bitta jadval).

## 2. Halol chegara: "AI o'zi boshqaradi" qanday ishlaydi
Nizom (§4.3, §8) bo'yicha pul, nashr va qaytarib bo'lmaydigan ishlarni asoschi tasdiqlaydi. Shuning uchun har amalning **xavf darajasi** bor:

| Daraja | Misol | Kim bajaradi |
|---|---|---|
| 🟢 O'qish / hisobot | raqamlar, xulosa, xatolar ro'yxati | agent o'zi, darhol |
| 🟡 Qaytariladigan | izohni "kutilmoqda" ga o'tkazish, promptga AI bahosi qo'yish, qoralama yozish | agent o'zi; audit jurnalida; asoschi bekor qila oladi |
| 🔴 Pul / nashr / blok | kredit berish, pul yechishni tasdiqlash, promptni nashr qilish, foydalanuvchini bloklash, xabar yuborish | agent **taklif** qiladi → "Tasdiq kutmoqda" → asoschi bitta tugma bilan tasdiqlaydi |

Ishonch oshgach, asoschi istalgan 🔴 turini 🟡 ga o'tkazishi mumkin (sozlama `agent_policies`). Agentlarning **kunlik AI xarajat chegarasi** bor (standart $1/kun jami), arzon model (Gemini Flash / Claude Haiku), ishlash jadvali bo'yicha (doimiy emas).

## 3. Agentlar (binodagi 14 xodim = 14 haqiqiy agent)
Har agent: `key`, nom, qavat, rol, **tizim prompti** (`apps/api/src/agents/prompts/<key>.md`, versiyalari `system_prompts` jadvalida), ruxsat etilgan vositalar (tools), jadval (cron), xavf chegarasi.

| Qavat | Agent | Nima qiladi | Vositalar | Jadval | Bugun |
|---|---|---|---|---|---|
| 1 | **Tahlilchi** | yangi foydalanuvchilar, faollik, voronka, retention | metrics.read | har 1 soat | ✅ |
| 1 | **Tekshiruvchi** | firibgarlik: ko'p hisob, g'alati to'lovlar, bonus suiiste'moli → blok taklifi | users.read, payments.read, propose(block) | har 1 soat | ✅ |
| 1 | **Operator** | yordam murojaatlariga javob qoralamasi | support.read, propose(reply) | har 15 daq | keyin (murojaatlar jadvali yo'q) |
| 1 | **Qabulxona** | yangi foydalanuvchini kutib olish, onboarding tugatmaganlar | users.read, propose(message) | kuniga 1 | keyin |
| 2 | **Prompt muhandisi** | promptlarni sinaydi, sifat bahosi, yangi isbotli prompt qoralamalari | prompts.read, ai.text, propose(publish) | kuniga 2 | ✅ (baho) |
| 2 | **Montaj nazoratchisi** | yiqilgan/sekin videolar, render xatolari sababi | studio.read | har 30 daq | ✅ |
| 2 | **Moderator** | izoh, natija, shikoyat va tekshiruvdagi promptlar navbati | moderation.read, hide(🟡), propose(publish/reject) | har 15 daq | ✅ |
| 2 | **Kontent muharriri** | mavsumiy to'plam, shablon g'oyalari, bosh sahifa bloklari | catalog.read, propose(feature) | kuniga 1 | keyin |
| 3 | **Server muhandisi** | API holati, navbat (jobs), xatolar foizi | system.read | har 15 daq | ✅ |
| 3 | **Kalit qo'riqchisi** | AI provayderlar holati (429/xato), kvota, kalit borligi (qiymatini hech qachon ko'rmaydi) | ai_calls.read | har 30 daq | ✅ |
| 3 | **Buxgalter** | daromad, AI xarajati, marja, muallif to'lovlari, pul yechish so'rovlari | finance.read, propose(payout) | har 1 soat | ✅ |
| 3 | **Marketolog** | kanal bo'yicha o'sish, referal, promo samarasi, e'lon qoralamalari | metrics.read, propose(broadcast) | kuniga 1 | keyin |
| 3 | **Xodimlar bo'limi** | agentlarning o'zini nazorat: kim ishlamadi, xarajat, sifat | agents.read | kuniga 1 | ✅ |
| 3 | **Kotib** | barcha natijalarni yig'ib asoschiga qisqa xulosa (ertalab + har 2 soat), tasdiqlar ro'yxati | reports.read | har 2 soat + 08:00 | ✅ |

Tizim promptlari tuzilishi (har biri): Kimsan (dunyo darajasidagi mutaxassis sifatida) · Promtis konteksti · Vazifa · Qanday o'ylash (tekshiruv ro'yxati) · Vositalar va chegaralar · Javob formati (qat'iy JSON: `summary`, `findings[]`, `proposals[]`, `metrics{}`) · Taqiqlar (to'qib chiqarilgan raqam yo'q, faqat vosita bergan ma'lumot; ma'lumot yo'q bo'lsa — "ma'lumot yetarli emas").

## 4. Ma'lumotlar (yangi jadvallar, `schema/agents.ts`)
- `agents` (key unique, name, floor, role, enabled, schedule_minutes, risk_policy jsonb, daily_budget_usd, last_run_at, status idle|working|error)
- `agent_runs` (agent_key, started/finished_at, ok, input_digest, output jsonb, cost_usd, error)
- `agent_reports` (run_id, agent_key, title, body, severity info|warn|critical, delivered_to_secretary_at, created_at) — bino animatsiyasining "qog'oz kartasi"
- `approvals` (agent_key, run_id, action, target_type, target_id, payload jsonb, reason, status pending|approved|rejected|expired, decided_by, decided_at; unique(action,target_id) pending bo'lsa) — ikki ko'rinish ham shu jadvaldan
- `secretary_briefs` (period, text, metrics jsonb, created_at)
- Mavjud: `audit_log` (har admin va agent harakati, `actor` = user yoki `agent:<key>`), `system_prompts`.

## 5. API (`/admin/*`, faqat `admin` roli)
- `GET /admin/metrics?range=today|7d|30d` — 4 asosiy raqam + grafik qatorlari (Toshkent vaqti bo'yicha kun chegarasi).
- `GET /admin/users?q=` · `GET /admin/users/:id` · `POST /admin/users/:id/credits {amount, reason}` (ledger, idempotent, audit) · `POST /admin/users/:id/block`.
- `GET /admin/payments` · `GET /admin/payouts` · `POST /admin/payouts/:id/approve|reject`.
- `GET /admin/moderation` (promptlar, izohlar, shikoyatlar) · `POST /admin/moderation/:type/:id/{approve|reject|hide}`.
- `GET /admin/catalog/{prompts,templates,voices,packages}` · `PATCH` (yoqish/o'chirish, narx).
- `GET /admin/audit`.
- Ofis: `GET /admin/office/state` (agentlar holati, so'nggi hisobotlar, kotibdagi kartalar, oxirgi xulosa, tasdiqlar soni) · `GET /admin/approvals` · `POST /admin/approvals/:id/approve|reject` (tasdiqlanganda tegishli admin amalini chaqiradi) · `POST /admin/agents/:key/run` (qo'lda ishga tushirish) · `PATCH /admin/agents/:key` (yoqish, jadval, byudjet).
- Agentlar ishlashi: mavjud `jobs` navbati, `agent.run` turi; har daqiqada rejalovchi jadvalga qarab navbatga qo'yadi.

## 6. Web
- `/[locale]/admin` — Dashboard: chapda menyu (Bosh panel, Foydalanuvchilar, To'lovlar, Moderatsiya, Katalog, Agentlar, Tasdiqlar, Audit), tepada 4 raqam kartasi + grafik; kompyuter uchun keng, telefonda ham ochiladi.
- `/[locale]/admin/office` — 3D bino (three.js kodi `apps/web/public/office/` ga ko'chiriladi), demo ma'lumot o'rniga `/admin/office/state` ni 5 s da so'raydi; agent natijasi paydo bo'lsa animatsiya (kotibga olib borish) o'shandan chiqadi; panel tugmalari haqiqiy API.
- Ikkala ko'rinish orasida bitta tugma: "🏢 Ofis ⇄ 📊 Dashboard".

## 7. Bajarish tartibi
- **Bugun (2-kun):** A) admin API P0 + audit (testlar bilan) · B) agentlar yadrosi + 10 ta "✅ Bugun" agent + tizim promptlari · C) Dashboard P0 ekranlari.
- **Ertaga ertalab:** D) 3D binoni haqiqiy ma'lumotga ulash; qolgan 4 agent. Keyin 3-kun (server) rejasi.
- Jamoa (tejamkor): bir vaqtda 2 ta Sonnet agent; koordinator (men) sxema, app.module, integratsiya va tekshiruv.

## 8. Xavflar
- Agentlar AI xarajati: kunlik chegara + mock rejim testlarda; jonli ishlashda Gemini kvotasi (billing yoqilmagan) — agentlar kvota tugasa "ishlay olmadim" deb hisobot beradi, ilovani to'xtatmaydi.
- 3D bino og'ir (≈370 KB kod + assetlar) — faqat `/admin/office` da yuklanadi, foydalanuvchi ilovasiga ta'sir qilmaydi.
- Admin kirishi hozircha Telegram + `admin` roli; 2FA serverga chiqishda.
