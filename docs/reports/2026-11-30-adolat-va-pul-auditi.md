# Promtis: adolat va pul oqimi auditi

Sana: 2026-11-30. Maqsad (asoschi): "Men va foydalanuvchilar o'rtasida kelishuvlar, narxlar, natijalar, xulosalar yo'qolmasin va hech bir mijoz norozi bo'lmasin."
Tekshirilgan: `docs/specs/2026-11-25-promtis-design.md` (§7.5-7.10, §14.1) va `apps/api/src` (wallet, payments, prompts, studio, assistant, creator, admin), matnlar: `packages/core/src/i18n`.
Usul: faqat o'qish (kod o'zgartirilmadi). Hech narsa ishga tushirilmadi, ya'ni quyidagi xulosalar kodni o'qishdan chiqarilgan. "Tekshirilmadi" deb yozilgan joylar rost shunday.

---

# 1-QISM. Asoschi uchun qisqa xulosa (1 sahifa)

## Umumiy baho

Pul hisobi (kreditlar, band qilish, to'lov provayderlari, ikki marta yechmaslik) **yaxshi qurilgan**: har bir kredit harakati daftarda (ledger) bor, qayta bosish ikki marta pul yechmaydi, Click/Payme/Stars to'lovlari takrorlanmaydi, muallif ulushi 14 kun "kutilmoqda"da turadi.

Lekin sizning asosiy maqsadingizga, "hech narsa yo'qolmasin, hech kim norozi bo'lmasin" talabiga, **hozirgi holatda javob bermaydi**. Sabab: tizim pulni to'g'ri **oladi**, lekin muammo chiqqanda pulni yoki natijani **qaytarish yo'llari yo'q yoki singan**.

## Eng muhim 4 ta xavf (P0, darhol tuzatish kerak)

1. **Pullik prompt xaridordan g'oyib bo'lishi mumkin.** Xaridor pul to'ladi. Keyin muallif promptni tahrirlasa, moderator yashirsa, shikoyatlar ko'payib avtomatik yashirilsa yoki muallif hisobini o'chirsa, xaridor o'z promptiga **kira olmaydi** (sahifa "topilmadi" deydi), pul esa qaytmaydi.
2. **Pulni qaytarish umuman yo'q.** Kodda `refund`, `refunded`, `reversed` holatlari e'lon qilingan, lekin ularni **hech narsa ishlatmaydi**. Xaridor "natija isbotga mos emas" desa, shikoyat faqat "ko'rib chiqildi" bo'lib yopiladi, pul qaytmaydi, muallif ulushi ham bekor bo'lmaydi. Ekranda "Xarid qaytarilmaydi" deb yozilgan, bu spetsifikatsiyaga (§7.9-F) zid.
3. **Video: pul olinadi, lekin natija soxta bo'lishi mumkin.** Agar haqiqiy AI (rasm/ovoz) 3 marta xato bersa, tizim **jimgina "soxta" (mock) rasm va ovozga o'tadi** va foydalanuvchidan to'liq narxni oladi. Foydalanuvchi xato xabarini ham ko'rmaydi. Shuningdek serverda AI kalitlari bo'lmasa, hammasi soxta ishlaydi va tizim buni to'xtatmaydi.
4. **Telegram Stars to'lovi o'tdi, kredit tushmadi.** Foydalanuvchi Stars to'ladi, lekin tizim to'lovni qo'llay olmasa (masalan to'lov yozuvi "failed" bo'lib qolgan), faqat jurnalga yoziladi. Foydalanuvchiga ham, sizga ham xabar bormaydi, qo'lda tuzatish vositasi yo'q. Stars qaytarish ham yozilmagan.

## Muhim (P1)

- Hisobni o'chirish: hamyondagi **sotib olingan kreditlar va muallifning kutilayotgan/yechiladigan daromadi yo'qoladi**, ogohlantirish yo'q.
- Muallifga pul o'tkazib bo'lmaydi: karta raqami faqat "8600 **** **** 1234" ko'rinishida saqlanadi, "to'landi" holatini qo'yadigan admin tugmasi ham yo'q.
- Mualliflarga "o'z havolangizdan 95%" va'da qilingan, lekin ilova havolani xarid so'roviga **hech qachon qo'shmaydi**, ya'ni doim 80% hisoblanadi.
- Yopiq retsept (§7.5) va "Bir marta sinash" **ishlamaydi**: yopiq retseptni sotib ham, ishga tushirib ham bo'lmaydi, muallif haqqi hech qachon hisoblanmaydi.
- Narx tasdiqlash ekranida ko'ringan narx bilan yechilgan narx farq qilishi mumkin (muallif/admin narxni o'sha zahoti o'zgartirsa).
- Yangi foydalanuvchi 50 "sovg'a" kredit oladi va balansda "yetarli" ko'radi, lekin sovg'a kredit bilan pullik prompt sotib olib bo'lmaydi (qoida to'g'ri, ko'rsatish noto'g'ri).
- Muallif sotuvdan keyin promptning matnini va isbotlarini butunlay almashtirishi mumkin, eski versiya saqlanmaydi (aldab sotish xavfi).
- Tarif: yangi tarif sotib olinsa eski to'langan oylar kuyadi; "istalgan vaqtda bekor qilish" va'dasi bor, bekor qilish funksiyasi yo'q; oylik kredit berish zanjiri bir marta uzilsa yillik tarifning qolgan oylari yo'qoladi.

## Raqamlar

| Daraja | Soni | Ma'nosi |
|---|---|---|
| P0 | 4 | Pul olingan, natija/qaytarish yo'q. Ishga tushirishdan oldin tuzatish shart |
| P1 | 8 | Va'da buzilmoqda yoki pul/ishonch yo'qolish xavfi |
| P2 | 12 | Kichik nomuvofiqlik, yaxshilash |

## Sizdan qaror kerak bo'lgan savollar

1. Qaytarilgan pul xaridorga **kredit** sifatida qaytadimi (tavsiya, §14.1.6 ga mos) yoki ba'zan haqiqiy pul sifatida ham?
2. Qaytarishda platformaning 20% ulushi kimning hisobidan? Tavsiya: platforma o'z ulushini ham qaytaradi (xaridor 100% oladi), muallifdan faqat uning 80% ushlanadi.
3. 24 soatlik kafolat faqat sizning ichki modellaringizdagi (Promtis'da yaratilgan isbotli) promptlarga to'liq ishlaydimi? Tashqi modellar (Midjourney, ChatGPT) uchun agent natijani qayta yarata olmaydi, qaror ko'proq odam qo'lida bo'ladi.
4. Hisob o'chirilganda qolgan pul bilan nima qilamiz? (Tavsiya: avval qoldiqni yechish yoki 30 kunlik "kutish" davri.)

## Tavsiya etilgan tartib

1. **1-hafta:** P0-1 (xaridor kirishi), P0-3 (soxta natijaga pul olmaslik), P0-4 (Stars qo'lda tuzatish + ogohlantirish), hisob o'chirishdagi pulni to'xtatish.
2. **2-hafta:** qaytarish tizimi (24 soatlik kafolat, 2-qism §B) + muallif to'lovi (payout) zanjirini yakunlash.
3. **3-hafta:** prompt muhandisi konveyeri (2-qism §A), versiyalash, narx tasdiqlash.

---

## Topilmalar jadvali

| № | Daraja | Oqim | Qisqa mazmuni | Tuzatish (qisqa) |
|---|---|---|---|---|
| F-01 | P0 | Prompt xaridi | Xaridor sotib olgan prompt yashirilsa/tahrirlansa/hisob o'chsa ochilmaydi | Egalik huquqi holatdan mustaqil bo'lsin; versiya nusxasi saqlansin |
| F-02 | P0 | Qaytarish | Qaytarish/bekor qilish kodi yo'q; `reversed`/`refunded` ishlatilmaydi | 24 soatlik kafolat tizimi (2-qism §B) |
| F-03 | P0 | Studiya | AI xato bersa soxta natijaga to'liq pul olinadi | Soxta provayderga o'tishni taqiqlash, xatoda kreditni qaytarish |
| F-04 | P0 | To'lov (Stars) | To'lov qo'llanmasa faqat log; foydalanuvchi va admin bilmaydi | "Qo'llanmagan to'lovlar" navbati, ogohlantirish, qo'lda qo'llash/qaytarish |
| F-05 | P1 | Hisobni o'chirish | Kredit va muallif daromadi yo'qoladi | O'chirishdan oldin qoldiq tekshiruvi/yechish |
| F-06 | P1 | Muallif to'lovi | Karta maskalangan; "to'landi" tugmasi yo'q; chek yo'q | To'lov provayderi orqali payout yoki xavfsiz shifrlangan saqlash; `payout.paid` amali |
| F-07 | P1 | Komissiya | 95% havola ulushi ilovada hech qachon qo'llanmaydi | Havolani saqlash va xarid so'roviga qo'shish; serverda ro'yxatga olingan manbani tekshirish |
| F-08 | P1 | Yopiq retsept | Sotib/ishga tushirib bo'lmaydi; muallif haqqi hisoblanmaydi | Ishga tushirish oqimini qurish yoki vaqtincha yashirish |
| F-09 | P1 | Narx | Tasdiqlangan narx yechilgan narxdan farq qilishi mumkin | `expectedPrice` talab qilish; admin narxini chegaralash |
| F-10 | P1 | Hamyon ko'rsatuvi | Xarid ekrani sovg'a kreditni ham "mavjud" deb ko'rsatadi | Marketplace uchun faqat sotib olingan kredit ko'rsatilsin |
| F-11 | P1 | Versiyalash | Sotuvdan keyin matn/isbot almashtirilishi mumkin, eski versiya yo'q | O'zgarmas prompt versiyalari |
| F-12 | P1 | Tarif | Qayta xarid o'tgan oylarni kuydiradi; bekor qilish yo'q; oylik berish zanjiri uziladi | Proratsiya yoki navbatga qo'yish; bekor qilish; zanjirni tiklovchi vazifa |
| F-13 | P2 | Studiya | Studiyada kreditlar "band" bo'lib qolib ketishi mumkin | Eskirgan band qilishlarni tozalovchi vazifa |
| F-14 | P2 | Kunlik limitlar | Kun UTC bo'yicha (Toshkentda 05:00 da yangilanadi) | Toshkent kuni bo'yicha |
| F-15 | P2 | Bepul qayta yaratish | Belgisiz (watermark'siz) chiqadi; sabab so'ralmaydi; xato bo'lsa ham kun limiti ketadi | Watermark qoidasi, sabab, muvaffaqiyatda hisoblash |
| F-16 | P2 | Yaxlitlash | Muallif ulushi pastga yaxlitlanadi, farq platformada qoladi, ko'rsatilmaydi | Aniq ko'rsatish va qoidani yozish |
| F-17 | P2 | Cheklar | Xaridorga chek/bildirishnoma yo'q; tarixda prompt nomi yo'q | Chek yozuvi, nom va narx tarixda |
| F-18 | P2 | Payme/Click | `GetStatement` bo'sh; to'lovdan keyin bekor qilish yo'q; eski "pending" yozuvlar | Hisob-kitob tekshiruvi, eskirgan to'lovlarni yopish |
| F-19 | P2 | Bonus | Ko'p akkauntdan sovg'a/taklif bonusi olish mumkin | Qurilma/telefon signali, limit |
| F-20 | P2 | AI yordamchi | Bepul xabar limiti parallel so'rovda oshishi mumkin | Qulf yoki hisoblagich |
| F-21 | P2 | Reyting/ishonch | Studiyada ishlatgan (to'lamagan) kishi reyting beradi; o'z-o'ziga sotib olish ishonchni oshiradi | Reyting faqat sotib olgan/to'liq ishlatganga, shubhali sotuvlarni sanamaslik |
| F-22 | P2 | Admin | Admin narx chegarasi (100 000) muallif chegarasidan (5 000) katta; "cash" bilan kredit yaratish bir kishi qo'lida | Chegara tekshiruvi, katta tuzatishga ikkinchi tasdiq |
| F-23 | P2 | Matnlar | "Xarid qaytarilmaydi" va "bekor qilishingiz mumkin" (tarif) hozirgi/keyingi holatga mos emas | Matnlarni yangilash |
| F-24 | P2 | Nizo | Shikoyat sababi `mismatch` hech qanday pul/reyting oqibatiga olib kelmaydi; "3+ yutqazilgan nizo" qoidasi yo'q | Nizo hisoblagichi va avtomatik chora (kafolat tizimi bilan birga) |

Jami: **P0 = 4** (F-01..F-04), **P1 = 8** (F-05..F-12), **P2 = 12** (F-13..F-24).

---

# 2-QISM. Texnik tafsilotlar

Belgilar: **Va'da** = foydalanuvchiga ko'rsatilgan matn/spetsifikatsiya. **Kod** = hozirgi xatti-harakat. Fayllar `apps/api/src/` ga nisbatan.

## 0. Kuchli tomonlar (saqlab qolish kerak)

- `wallet/wallet.service.ts`: `reserve` foydalanuvchi qatorini qulflaydi (`FOR UPDATE`), shuning uchun parallel xaridlar bir-birini kutadi; `settle`/`release` idempotent; daftar kaliti (`idempotencyKey`) unique.
- `prompts/purchase.service.ts`: xarid, hold, yechish, muallif ulushi bitta tranzaksiyada; `unique(user_id, prompt_id)` ikki marta sotib olishni to'sadi; `creator_earnings.purchase_id` unique.
- `payments/payments.service.ts` `markPaidIn`: to'lov qatori qulflanadi, `pending -> paid` bir marta; bonus/referral kalitlari idempotent; summa mos kelmasa (`PAYMENT_AMOUNT_MISMATCH`) rad etiladi.
- Marketplace faqat **sotib olingan (cash)** kreditni yechadi (`reserve(..., 'marketplace')`), bonus muallifga o'tmaydi: §14.1.2 ga mos.
- Admin pul amali (`user.credit_adjust`) idempotent, auditga yoziladi, sabab majburiy, bonus standart.

## 1. Oqimlar bo'yicha tahlil

### 1.1 Kredit sotib olish (Click / Payme / Stars)

| Nima | Tafsilot |
|---|---|
| Va'da | "Darhol tushadi" (`wallet.credits.instant`), "1 kredit taxminan 100 so'm", paketlar 100/300/1000(+150 bonus). |
| Kod | Checkout `payments` qatorini narx snapshot'i bilan yaratadi (`credits`, `bonusCredits`, `amount`). Webhook `markPaidIn` ni chaqiradi. Narx paketi keyin o'zgarsa ham snapshot ishlatiladi: to'g'ri. |
| Narx hisobi | 100 kredit = 10 000 so'm (100 so'm/kredit), 300 = 30 000, 1000+150 = 100 000. Stars: 75/210/650. Obuna kreditlari so'mga qimmatroq (Start 163, Pro 149, Jamoa 130 so'm/kredit): bu platforma uchun foydali, lekin ular "cash" kredit va muallifga 100 so'm/kredit hisobida to'lanadi. |
| Bo'shliqlar | **F-04** (Stars qo'llanmasa jim), **F-18**, **F-17** (chek yo'q), **F-19**. |

**F-04 (P0) Stars to'lovi qo'llanmasa.** `payments/stars.ts` `successful_payment` kelganda `markPaid` ni chaqiradi. `AppError` (masalan `PAYMENT_NOT_PENDING`, `PAYMENT_AMOUNT_MISMATCH`, `PAYMENT_NOT_FOUND`) bo'lsa faqat `logger.error` yoziladi ("qo'lda qaytarish uchun"). Aniq holat: `checkout` ichida `createInvoiceLink` xatosida `markFailed` chaqiriladi, lekin agar hisob-faktura aslida yaratilib javob yo'qolsa va foydalanuvchi to'lasa, to'lov `failed` bo'ladi va `markPaid` `PAYMENT_NOT_PENDING` bilan yiqiladi. Telegram tomonida Stars olingan. Foydalanuvchi: kredit yo'q. Admin: faqat log. `refundStarPayment` chaqiruvi kodda **yo'q** (`grep` natijasi bo'sh).
Tuzatish:
1. `payment_incidents` jadvali (`payment_id | provider | external_id | reason | raw | status(open/applied/refunded) | created_at`). Har qo'llanmagan to'lovda yozing va adminga bildirishnoma yuboring.
2. Admin amali `payment.apply` (qo'lda `markPaid`, `failed` dan ham) va `payment.refund_stars` (Bot API `refundStarPayment`).
3. `failed` to'lov uchun `successful_payment` kelsa avtomatik `failed -> paid` o'tishga ruxsat bering (pul haqiqatan o'tgan, provayder tasdig'i ustun).
4. Foydalanuvchiga: "To'lovingiz qabul qilindi, kredit 1 soat ichida tushmasa, qo'llab-quvvatlashga yozing" + avtomatik qo'llab-quvvatlash so'rovi.

**F-18 (P2) Payme/Click.** `payme.ts`: `GetStatement` doim `[]` qaytaradi, Payme hisob-kitob (reconciliation) imkonsiz. `CancelTransaction` to'langan (state 2) tranzaksiya uchun `-31007` qaytaradi, ya'ni Payme tomondan qaytarish rad etiladi va kredit foydalanuvchida qoladi (bu ma'lum qaror, lekin hujjatlashtirilmagan). Click: `p.status === 'paid'` bo'lib `error<0` kelsa `-9 cancelled` javobi, kredit esa qoladi. Eskirgan `pending` to'lovlar (Click/Stars) hech qachon yopilmaydi, faqat Payme 12 soatda. Tuzatish: `GetStatement` ni haqiqiy ma'lumot bilan to'ldirish; 24 soatdan keyin `pending -> expired` vazifasi; to'langan to'lovni qaytarish siyosatini yozish.

**F-17 (P2) Chek.** Tarix yozuvi "Kredit paketi" deydi, so'm summasi, provayder, to'lov raqami ko'rinmaydi. O'zbekistonda onlayn to'lovda fiskal chek talabi bo'lishi mumkin (provayder bajaradimi: **tekshirilmadi, yurist/provayder bilan aniqlang**). Tuzatish: `GET /wallet/payments/:id` natijasida chek (summa, valyuta, sana, provayder, tranzaksiya ID) va tarixda bosiladigan "Chek".

**F-19 (P2) Bonus suiiste'moli.** Xush kelibsiz 50 kredit `welcome:<provider>:<providerUserId>` kaliti bilan har yangi Telegram akkauntga beriladi; taklif bonusi (30) ikkala tomonga birinchi **har qanday** to'lovdan keyin. Bonus kredit faqat xizmatlarga sarflanadi (muallifga o'tmaydi), shuning uchun zarar chegaralangan (taxminan 1 video / yangi akkaunt, AI tannarxi). Tuzatish: telefon tasdig'i yoki qurilma signali bilan bonusni bog'lash; taklif bonusi minimal to'lov summasiga bog'lansin; kunlik bonus limiti.

### 1.2 Prompt xaridi va muallif ulushi (§7.9-D, E)

| Nima | Tafsilot |
|---|---|
| Va'da | "Xarid qaytarilmaydi. Prompt hisobingizda doimiy qoladi" (`prompts.buy.note`); spec: "Mening promptlarim'ga tushadi, abadiy". Muallifga: "Har sotuvdan 80%", "O'z havolangizdan 95%", 14 kun kutilmoqda. |
| Kod | Xarid bitta tranzaksiya: hold, `prompt_purchases`, settle, `creator_earnings(pending, availableAt = +14 kun)`. Ulush `floor(gross * 80/100)`. |

**F-01 (P0) Xaridorning prompti g'oyib bo'lishi.**
- `prompts.service.ts` `load()`: `status !== 'published'` bo'lsa va ko'ruvchi muallif/admin bo'lmasa **404**. Xaridor ham shu qoidaga tushadi.
- `purchasedList` kartochkalari `isPublished` bilan cheklanadi, ya'ni yashirilgan prompt "Mening promptlarim"dan ham ketadi.
- Holatlar: (a) muallif `update()` qilsa prompt `review` ga tushadi, har tahrirda; (b) moderator/`prompt.hide`/`prompt.reject`; (c) bir necha ishonchli shikoyatda avtomatik yashirish (`comments.service.ts` `reportPrompt`); (d) muallif hisobini o'chirsa `account_deleted` bilan yashirinadi (`profile.service.ts` `deleteAccount`).
- Natija: pul to'langan, kirish yo'q, qaytarish yo'q.
Tuzatish: egalik `prompt_purchases` dan olinsin, holatdan mustaqil. `load()` va `copy()` da `purchased` bo'lsa har qanday holatda (hidden/rejected/review) matn ko'rsatilsin (faqat qonun yoki zararli kontent bo'lsa "olib tashlandi + pul qaytarildi" yo'li). Tahrirda eski versiya xaridorga saqlansin (F-11). Hide qilinganda xaridor ro'yxatida qolsin, yangi savdo to'xtasin.

**F-09 (P1) Narx.** `BuyScreen.tsx` `POST /prompts/:id/purchase` ga `{}` yuboradi. Serverda narx `p.priceCredits` dan o'qiladi. Ekranda ko'rgan narx bilan yechiladigan narx o'rtasida muallif `update()` qilsa yoki admin `PATCH /admin/catalog/prompts/:id` bilan narxni o'zgartirsa, xaridor boshqa summa to'laydi. Admin chegarasi 0..100 000, muallif chegarasi 20..5 000 (spec §7.9-B), ya'ni admin 5 000 dan oshirib qo'yishi mumkin. Studiya ham: `generate()` narxni o'zi hisoblaydi; ekrandagi `quote` bilan orada shablon narxi o'zgarsa farq chiqadi.
Tuzatish: `purchase({ expectedPrice })` va `generate({ expectedPrice })` majburiy; farq bo'lsa `409 PRICE_CHANGED { price }` va yangi tasdiq. Admin patch'ni `PRICE_MIN..PRICE_MAX` bilan cheklang va o'zgarishni narx tarixiga yozing.

**F-10 (P1) Hamyon ko'rsatuvi.** `BuyScreen.tsx`: `balance = session.balance.available` (cash + bonus). Xarid esa faqat cash'dan (`reserve` 'marketplace'). Yangi foydalanuvchi 50 bonus bilan 40 kreditli promptda "yetarli" ko'radi, bosganda `402 INSUFFICIENT_FUNDS`, matn: "Xarid amalga oshmadi". Tuzatish: ekranda `balance.cash - reservedCash` ko'rsatilsin va "Sovg'a kreditlar faqat videoga/AI yordamchiga ishlaydi" izohi.

**F-07 (P1) 95% havola ulushi.** `purchase.service.ts` `ref` ni faqat so'rov tanasidan oladi; `BuyScreen` doim `{}` yuboradi, `ref` hech qaerda saqlanmaydi (`web/` da xarid bilan bog'liq `ref` qidiruvi natija bermadi). Demak mualliflarga e'lon qilingan 95% hech qachon hisoblanmaydi. Teskari xavf: `ref` mijoz tomonidan beriladi; kimdir boshqa akkaunt orqali o'z promptini `ref` bilan sotib olib 95% olishi va o'z sotuvlari/reytingini oshirishi mumkin (F-21).
Tuzatish: havolaga kirishda `attribution` yozuvi (`user_id`, `creator_id`, `first_seen_at`, 30 kun) serverda saqlansin; xaridda server o'zi tekshirsin; muallifning o'z akkaunti/qarindosh akkaunt (bir xil qurilma) bo'lsa 80% qolsin.

**F-16 (P2) Yaxlitlash.** `creatorAmount = floor(gross*sharePct/100)`. Misol: 21 kredit, 80% = 16.8, muallifga 16, platformaga 5 (haqiqiy 4.2). 95%: 21 -> 19. Farq har sotuvda platformada qoladi, lekin muallifga hech qaerda ko'rsatilmaydi va platforma ulushi daftarda yozilmaydi. Tuzatish: `creator_earnings` ga `platform_fee` ustuni; UI da "21 kredit - platforma 5 = 16" ko'rsatilsin; qoida shartlarda yozilsin.

**F-21 (P2) Reyting va ishonch.** `viewerState.ran` (studiya loyihasi `done` va `prompt_id` shu prompt) pullik promptni sotib olmasdan **to'liq og'irlikdagi (1.0) reyting** huquqini beradi: `studio.create` har bir `published` promptdan loyiha yaratishga ruxsat beradi (matn faqat sarlavha/tavsif, lekin huquq beriladi). `isTrusted` sotuvlarni `prompt_purchases` dan sanaydi, qaytarilgan sotuvlarni chiqarmaydi (qaytarish tizimi qo'shilganda yangilash kerak). Tuzatish: reyting og'irligi `purchased` uchungina 1.0; sanash `status = active` xaridlar bilan.

**F-17** (xaridorga chek): `purchase()` faqat muallifga bildirishnoma yuboradi, xaridorga yo'q. Tarixda sarlavha doim "Prompt sotib olindi" (prompt nomi va narxi yo'q, `wallet.queries.ts` `spendMeta`). Tuzatish: `refId = prompt:<id>` dan nom olish; xaridga bildirishnoma ("<Nom> sotib olindi, -X kredit, 24 soat ichida kafolat").

### 1.3 Muallif daromadi va pul yechish (§7.9-G)

| Nima | Tafsilot |
|---|---|
| Va'da | "So'rov 1-2 ish kunida ko'rib chiqiladi va kartangizga o'tkazib beriladi" (`creator.pay.note`), min 1000 kredit (100 000 so'm), spec: "chek". |
| Kod | `payouts.request`: min tekshiruv, ochiq so'rov 1 ta, daromad qatorlarini `withdrawn` ga o'tkazadi; `approve`, `reject` admin tomonidan; `markPaid` servis metodi bor. |

**F-06 (P1) Payout bajarilmaydi.**
1. `maskPayoutDetails` karta raqamini darhol maskalaydi, to'liq raqam hech qayerda saqlanmaydi (`creator_profiles.payout_details` = "8600 **** **** 1234"). Admin pulni qaysi kartaga o'tkazishini bilmaydi. Provayder tokenizatsiyasi yoki payout API kodda **yo'q**.
2. `payouts.service.ts markPaid` bor, lekin `admin.controller.ts` va `ADMIN_ACTIONS` da `payout.paid` **yo'q**: so'rov `approved` da qolib ketadi, "Pul kartangizga o'tkazildi" bildirishnomasi hech qachon yuborilmaydi.
3. Chek (o'tkazma raqami, sana, summa so'mda) saqlanmaydi.
4. `reject` `approved` holatdan ham ishlaydi va daromadni `available` ga qaytaradi, lekin `paid` dan keyin teskari yo'q.
Tuzatish: (a) provayder payout API (§14 savol 6 hal bo'lgunga qadar) yoki to'liq raqamni shifrlangan (KMS) saqlash va adminga faqat tasdiq paytida ochish; (b) `payout.paid` amali `{ transferRef, paidAt, amountUzs }` bilan; (c) `payouts` ga `uzs_amount`, `fx_rate`, `receipt_ref`; (d) SLA: 2 ish kunidan oshgan so'rovga admin ogohlantirishi.

**F-05 (P1) Hisobni o'chirish.** `profile.service.ts deleteAccount`: ochiq payout bo'lmasa o'chiradi; `creator_profiles.payout_details = null`, status `blocked`, promptlar `hidden`. Hamyon qoldig'i (cash kreditlar, ya'ni haqiqiy pul), `pending/available` muallif daromadi **tekshirilmaydi va hisobga olinmaydi**; foydalanuvchi qaytib kira olmaydi. Ogohlantirish matni faqat profil va promptlar haqida (`profile.settings.deleteBody`). Muallifning xaridorlari ham prompt'dan ayriladi (F-01).
Tuzatish: o'chirishdan oldin: kredit qoldig'i va daromadni ko'rsatish; muallifga "avval yechib oling yoki 30 kunga kutish"; muallif promptlari xaridorlar uchun "faqat ega bo'lganlar uchun" holatda qoladi; daromad 30 kundan so'ng ham yechilishi mumkin (hisob yopiq, lekin pul egasiga).

### 1.4 Studiya: video yaratish (§7.7)

| Nima | Tafsilot |
|---|---|
| Va'da | Narx kartasi, "Xatolik bo'lsa kredit avtomatik qaytadi", "Bepul qayta yaratish kuniga 1 marta", watermark faqat bonus kredit bilan. |
| Kod | `generate`: loyiha holatini `queued` ga atomik o'tkazadi, `reserve`, vazifa; muvaffaqiyatda `settle`, yakuniy xatoda `release` + bildirishnoma. |

**F-03 (P0) Soxta natijaga to'liq narx.** `studio.render.ts`: `sceneMedia` rasm uchun `attempt` 3 marta urinadi, bo'lmasa `new MockImageAI().generate(...)` (belgi yozuvli qo'pol rasm) ishlatadi; `sceneAudio` ham `MockTTS().speak(...)` (sintetik WAV, haqiqiy nutq emas). Hold hech qachon `release` qilinmaydi, chunki render "muvaffaqiyatli" tugaydi: `status = done`, `settle`. Foydalanuvchi to'liq narx to'laydi. AI video shablonlarida (`ai_video`, qimmat) `MockVideoAI`/rasmga tushish ham xuddi shunday. Bundan tashqari `ai/registry.ts`: kalit bo'lmasa har bir imkoniyat uchun mock tanlanadi, **production'da mockni taqiqlovchi qo'riqchi topilmadi**.
Tuzatish:
1. `NODE_ENV=production` da mock provayder bilan ishga tushmaslik (`loadConfig` da xato) yoki mock hollarda `generate` ni `503 AI_UNAVAILABLE` bilan to'xtatish (kredit olinmasdan).
2. Renderda zaxira "mock" ga o'tish o'rniga: sahna ishlamasa butun render xato ("yakuniy xato") va hold `release`. Faqat qimmat bo'lmagan (shablon) rejimda mos keladigan *haqiqiy* zaxira provayderga o'tish.
3. Renderdan keyin avtomatik sifat tekshiruvi: soxta ishlatilgan sahna soni > 0 bo'lsa narxni mutanosib qaytarish yoki bildirishnoma.
4. Daftarga `spend` yozuvida natija `project_id` bilan bog'lansin (allaqachon `refId`).

**F-13 (P2) Band qilingan kreditlar.** `generate()`: `UPDATE ... status='queued'` (claim) -> `reserve` -> vazifa. Jarayon claim va reserve orasida o'lsa loyiha `queued` da, kreditsiz va vazifasiz qoladi; `remove()` va `patch()` `PROJECT_BUSY` beradi, foydalanuvchi ilgarilab ketolmaydi. Aksincha: hold yaratilgan, lekin `holdId` yozilishidan oldin uzilsa, hold abadiy `held` (balansdan band). Vazifalar `recoverStale` bilan qayta navbatga qaytadi, lekin eskirgan `held` holdlarni tozalovchi vazifa **yo'q**. Tuzatish: har soatlik vazifa: `held` > 2 soat va unga mos faol render yo'q bo'lsa `release`; `queued` > 30 daqiqa va vazifa yo'q bo'lsa `draft` ga qaytarish.

**F-14 (P2) Vaqt zonasi.** `AiService.usedToday` (`setUTCHours(0,0,0,0)`), `regenerateFree` (`startOfDay UTC`), skript limiti: kun UTC bo'yicha, ya'ni Toshkentda 05:00 da yangilanadi. Foydalanuvchi "kuniga 10 xabar" ni 00:00 da kutadi. Muallif grafigi (`creator.service.ts`) Toshkent (UTC+5) bo'yicha: nomuvofiq. Tuzatish: umumiy `dayStart(tz='Asia/Tashkent')` yordamchisi; Qozog'iston (UTC+5/+6) uchun foydalanuvchi zonasi.

**F-15 (P2) Bepul qayta yaratish.** (a) `regenerateFree` hold'siz (`holdId=null`), `watermark: hold ? hold.cash === 0 : false` ga ko'ra **watermark'siz** chiqadi, ya'ni bonus bilan yaratilgan videoni bepul qayta yaratib belgisiz olish mumkin (spec: "bonus kreditlarda kichik logo"). (b) Sabab so'ralmaydi (§7.7 "[👎 Sifat yomon] -> sabab"), shuning uchun sifat signali yo'qoladi. (c) Kun limiti vazifa yaratilgan zahoti sarflanadi: render xato bo'lsa ham kun "ishlatilgan". Tuzatish: watermark qoidasini asl yaratilish usulidan (`projects.watermarked`) olish; sabab maydoni; limitni muvaffaqiyatli natijada hisoblash.

Qo'shimcha: `plans.watermark` bayrog'i va `perks` ("Ustuvor navbat", "Barcha premium uslublar") kodda hech qaerda ishlatilmaydi. Watermark faqat cash/bonus aralashmasiga bog'liq: tarif sotib olgan foydalanuvchi kreditini sarflab bo'lib bonus bilan yaratsa belgi chiqadi (to'g'ri), lekin tarif va'dasi ("Belgisiz video") uchun alohida tekshiruv yo'q.

### 1.5 AI yordamchi (§7.8, §7.10)

`assistant.service.ts`: bepul limit `ai.usedToday('assistant.*')` bilan o'qiladi, so'ng `reserve` (limit tugagan bo'lsa), AI, `settle`; AI xatosida `release` va `refunded: true`: to'g'ri va tushunarli. Zaiflik **F-20 (P2)**: limit tekshiruvi va AI chaqiruvi atomik emas, ya'ni bir vaqtda yuborilgan bir nechta so'rov hammasi "bepul" bo'lib o'tadi (zarar: bir necha bepul xabar). Ikkinchi nuqta: `ai_calls` yozuvi AI muvaffaqiyatli bo'lsa ham javob saqlanmay qolsa ham sanaladi (foydalanuvchi bepul xabarini yo'qotadi). Tuzatish: foydalanuvchi bo'yicha qisqa advisory lock yoki kun hisoblagichi jadvali.

### 1.6 Tarif va obunalar (§7.10)

**F-12 (P1).**
- `markPaidIn`: yangi tarif to'langanda eski faol obuna `canceled` qilinadi, "avval berilgan oylar qoladi", lekin **to'langan, hali berilmagan oylar yo'qoladi** (yillik tarifda 11 oy). Proratsiya, navbatga qo'yish yoki ogohlantirish yo'q.
- Matn: "Istalgan vaqtda tarifni o'zgartirishingiz yoki bekor qilishingiz mumkin" (`wallet.plans.sub`). Bekor qilish API/tugmasi **yo'q**; avtoyangilanish yo'q (har tarif bir martalik 1 yoki 12 oylik).
- Oylik kredit zanjiri: `grantSubscriptionPeriod` keyingi oyni faqat o'zi muvaffaqiyatli tugagach navbatga qo'yadi. Vazifa 5 urinishdan keyin `failed` bo'lsa (masalan 2.5 daqiqalik backoff ichida baza uzilishi), keyingi oylar **abadiy** berilmaydi.
Tuzatish: (a) har kuni ishlaydigan "muddati kelgan obuna oylarini berish" vazifasi (`period` ni hisoblab, idempotent kalit `sub:<id>:<n>` bilan); (b) tarif almashtirishda qolgan oylar uchun qolgan kreditni darhol berish yoki yangi tarif muddatiga qo'shish; (c) "bekor qilish" ni olib tashlash yoki joriy davr oxirigacha to'xtatish tugmasi; (d) tarif perklarini haqiqatan amalga oshirish yoki matndan olib tashlash.

### 1.7 Yopiq retsept va "Bir marta sinash" (§7.5, §7.9-E)

**F-08 (P1).** Spetsifikatsiyada tugmalar: yopiq retseptda [⚡ Ishga tushirish, 💎 X], pullik ochiqda [⚡ Bir marta sinash]. Kod: `purchase()` yopiq retseptda `400 PROMPT_NOT_FOR_SALE`; ishga tushirish xizmati, `run:<projectId>` muallif haqi (`creator_earnings.ref_id`) **hech qaerda yozilmaydi**. Studiya `create({promptId})` faqat sarlavha/tavsif bilan oddiy loyiha yaratadi (matn ishlatilmaydi, narx qo'shilmaydi). Mualliflar yopiq retsept joylay oladi (`authorFeeCredits`), karta narxi chiqadi, lekin sotuv/daromad bo'lmaydi. Xaridor va muallif uchun mahsulot "qotib qolgan".
Tuzatish: `POST /prompts/:id/run` (narx = generatsiya + `authorFee`), `reserve -> render -> settle`, muvaffaqiyatda `creator_earnings(ref_id = run:<projectId>)` pending (kafolat oynasi 2-qism §B ga bo'ysunadi); texnik xatoda to'liq qaytarish (§7.7 mantig'i). Bu amalga oshgunga qadar yopiq retsept yaratishni yoki ko'rsatishni o'chiring.

### 1.8 Versiyalar, tahrir va moderatsiya

**F-11 (P1).** `creator.service.ts update()`: `prompts` qatorini to'liq almashtiradi (matn, isbotlar, narx, tur) va `status='review'`. `kind` faqat birinchi sotuvgacha o'zgaradi, lekin matn, narx, isbotlar va modellar sotuvdan keyin ham o'zgaradi. Xaridor sotib olgan matn (aynan shu matn uchun to'lagan) almashtiriladi va eski nusxa saqlanmaydi. Spetsifikatsiya: "eski xaridorlarga yangi versiya bepul": ya'ni xaridor yangisini oladi, lekin eskisini ham yo'qotmasligi kerak. Aldab sotish: arzon prompt sotib, keyin muallif matnni ma'nosiz qilib qo'yadi. Tuzatish: `prompt_versions` (2-qism §A.2); `prompt_purchases.version_id` xarid vaqtidagi versiya; xaridor har ikki versiyani ko'ra oladi.

**F-24 (P2) Nizo va shikoyat.** `report.reason = 'mismatch'` va "leak" faqat umumiy hisoblagich; `report.resolve` faqat holatni o'zgartiradi (`admin-actions.service.ts`). Spec §7.9-F: nizo -> xaridor o'z natijasini yuklaydi -> moderator qaror -> qaytarish muallif "kutilmoqda" dan -> yutqazgan nizolar reytingni tushiradi, 3+ da prompt yashirinadi. Hech biri qurilmagan. Yashirish faqat shikoyat soniga qarab ishlaydi va xaridorlarni zarar ko'radi (F-01). Tuzatish: kafolat tizimi (2-qism §B).

### 1.9 Admin amallari

**F-22 (P2).**
- `PATCH /admin/catalog/prompts/:id` narx 0..100000 (muallif chegarasi 20..5000), tekshiruvsiz, xaridorlarga/muallifga xabarsiz.
- `user.credit_adjust` `pot: 'cash'` bilan haqiqiy pulga teng, muallifga o'tkazib yechib olinadigan kredit yaratish mumkin; bitta admin, bitta so'rov, sabab matni erkin. Audit bor (yaxshi), lekin ikki kishi tasdig'i yoki kunlik chegara yo'q.
- `payments`, `payouts` ro'yxatlari bor, lekin to'lovni qo'lda qo'llash/qaytarish amali yo'q (F-04, F-06).
Tuzatish: chegaralar, `cash` tuzatishlarga ikkinchi tasdiq yoki kunlik limit, narx o'zgarishini audit va xaridor ro'yxatiga ta'sirsiz qilish.

### 1.10 Matnlar (UI va'dasi, §7.10)

**F-23 (P2).** Hozirgi nomuvofiqliklar:
| Matn | Muammo |
|---|---|
| `prompts.buy.note`: "Xarid qaytarilmaydi" | Spec §7.9-F nizo orqali qaytarishni nazarda tutadi; yangi kafolat bilan zid |
| `wallet.plans.sub`: "bekor qilishingiz mumkin" | Bekor qilish yo'q (F-12) |
| `wallet.credits.instant`: "Darhol tushadi" | Stars/Payme/Click kechikishi va F-04 holatlarida to'g'ri emas |
| `creator.apply.h2`: "O'z havolangizdan 95%" | Hozir ishlamaydi (F-07) |
| `creator.pay.note`: "1-2 ish kunida" | SLA nazorati yo'q (F-06) |
| `profile.settings.deleteBody` | Pul yo'qolishi haqida gap yo'q (F-05) |
| Hamyon "Umumiy balans" | Bonus alohida ko'rsatilgan, lekin marketplace uchun yaroqsizligi aytilmagan (F-10) |
Tuzatish: kafolat va qoidalar tasdiqlangach matnlarni to'rt tilda (uz-Latn, uz-Cyrl, ru, en) yangilash.

---

## 2. Iqtisodiy eslatma (kanal komissiyasi)

§14.1.1 ga ko'ra komissiyani narx qoplashi kerak. Hozirgi jadval: 100 kredit = 10 000 so'm yoki 75 Stars. Muallifga har kredit uchun 100 so'm (80% = 80 so'm; havola bilan 95 so'm) to'lanadi. Telegram Stars'ni to'plangan pulga aylantirish va App Store/Google Play komissiyasi 100 so'm/kredit nisbatini yutib yuborishi mumkin: ayniqsa 95% ulushda platformaning farqi nolga yaqin yoki manfiy bo'lishi mumkin. Aniq Stars/so'm kursini men tekshirmadim; **moliyaviy modelni (Stars kursi, komissiyalar, 95% ulush) alohida hisoblash tavsiya etiladi** va F-07 ni tuzatishdan oldin 95% ulushning iqtisodiy ma'nosini tasdiqlash kerak.

---

# 3-QISM. Dizayn (amalga oshirilmaydi): asoschi qarorlari

## A. Muallif promptini tekshirish konveyeri ("Promtis sinovidan o'tgan")

### A.1 Maqsad va tamoyillar

1. Hech bir pullik prompt sinovdan o'tmasdan ("Promtis sinovidan o'tgan" belgisisiz) kafolatsiz sotilmasin.
2. Belgi **halol** bo'lsin: faqat Promtis ichki modellarida (`PROMPT_MODELS.internal = true`) haqiqatan **ishga tushirilgan** promptga qo'yiladi. Tashqi model (Midjourney, ChatGPT...) uchun belgi "Matni tekshirilgan" (ishga tushirilmagan), alohida matn va rang bilan.
3. Natijalarni tanlab olish (cherry-picking) taqiqlanadi: sinov N marta ishlaydi va **muvaffaqiyat nisbati** xaridorga ko'rsatiladi ("5 sinovdan 4 tasi isbotga mos").
4. Yopiq retsept matni agentdan tashqariga chiqmaydi (agent faqat server ichida, ma'lumot chiqarmaydi: `prompt_muhandisi.md` taqiqlariga mos).

### A.2 Ma'lumotlar modeli

```
prompt_versions (yangi)
  id uuid PK, prompt_id FK, version int, body text, variables jsonb,
  models text[], kind, price_credits, author_fee_credits, proofs_snapshot jsonb,
  content_hash text,           -- sha256(body+models+variables), qayta sinovni boshqaradi
  created_at; UNIQUE(prompt_id, version); IMMUTABLE (UPDATE/DELETE taqiqlangan triggerda)

prompts (o'zgarish)
  + current_version_id FK prompt_versions
  + test_status text: none | queued | running | passed | failed | external_only
  + tested_version_id FK, tested_at, test_badge text: 'tested' | 'text_checked' | null
  + approval_status text: draft | agent_review | awaiting_founder | approved | needs_fix | rejected
  + published_version_id FK     -- xaridorlar ko'radigan versiya

prompt_test_runs (yangi)       -- bitta urinish = bitta qator
  id, version_id FK, run_index int, model text, input_vars jsonb (agent tuzgan o'rnak qiymatlar),
  status: queued|running|ok|failed|blocked_by_safety,
  output_url, output_sha256, phash text,         -- perceptual hash: nusxa/o'g'irlik aniqlash
  cost_usd numeric, latency_ms, error text, created_at
  UNIQUE(version_id, run_index, model)

prompt_test_reports (yangi)    -- bitta versiya = bitta hisobot (qayta sinovda yangisi)
  id, version_id FK, agent_version text,
  quality_score int, originality_score int, safety_score int, consistency_score int, -- 0..100
  duplicate_of_prompt_id FK null, duplicate_similarity numeric (matn) , duplicate_proof_phash_match bool,
  success_rate numeric (nechta run isbotga mos / N), runs_total int, runs_ok int,
  suggested_price int, price_band_min int, price_band_max int, price_rationale text,
  selected_proof_run_ids uuid[], flags text[], verdict: pass|needs_fix|reject|escalate,
  reasons text[], created_at

creator_trust (yangi yoki view)
  creator_id, sales_net int (qaytarilmagan), rating numeric, refund_rate numeric, upheld_reports int,
  trusted bool computed
```

`prompts.status` hozirgi qiymatlari (`draft/review/published/needs_fix/rejected/hidden`) saqlanadi; yangi `approval_status` ichki oqim holatini ko'rsatadi, mavjud kod bilan moslik uchun `published` faqat `approved` dan keyin.

### A.3 Holatlar mashinasi

```
draft -> submitted -> agent_review --pass--> awaiting_founder --approve--> published (badge)
                         |  \--needs_fix--> needs_fix --creator edits--> submitted (yangi versiya)
                         |  \--reject-----> rejected (sabab)
                         \--escalate------> awaiting_founder (agent shubhali)
trusted (>=20 sof sotuv, rating >= 4.5, qaytarish < 5%, upheld_reports = 0)
   agent_review --pass AND safety >= 90 AND duplicate false--> published (auto), asoschiga keyin tekshiruv ro'yxati
```

- `submitted -> agent_review`: vazifa `prompt.test` (job queue, `dedupeKey: prompt-test:<versionId>`).
- `agent_review`: 1) statik tekshiruv (qoidalar, NSFW/brend/haqorat, havola/telefon, takroriylik matn bo'yicha `similarity.ts`), 2) o'zgaruvchilar uchun agent mantiqiy namunaviy qiymat tuzadi, 3) N=5 marta (ishonchli muallifda N=2) ichki modellarda ishga tushiradi, 4) har natijani baholaydi (isbot tavsifiga mosligi, xavfsizlik, pHash bo'yicha mavjud isbotlarga o'xshashlik), 5) eng yaxshi 3 ta natijani "✅ Promtis'da yaratilgan" isbot sifatida tanlaydi (muallif ko'radi va rad eta oladi, lekin almashtira olmaydi: aralashuv yo'q), 6) narx tavsiyasi.
- `awaiting_founder`: asoschi paneli: agent hisoboti, natijalar, narx tavsiyasi, bir bosishda **Tasdiqlash / Tuzatish so'rash / Rad etish** (`AdminActionsService.execute` orqali `prompt.publish` va audit).
- Tahrir: matn/model/o'zgaruvchi o'zgarsa `content_hash` o'zgaradi -> yangi versiya -> to'liq qayta sinov. Faqat narx yoki tavsif o'zgarsa: sinov qayta ishlamaydi, lekin narx `price_band` dan chiqsa (±40%) `awaiting_founder`.
- Yopiq retsept: xuddi shu, lekin hisobotda matn ko'rinmaydi (faqat ball va isbot natijalari).

### A.4 Narx tavsiyasi (qoida, taxmin)

`suggested_price = clamp(base(type) * (0.6*quality + 0.4*originality)/100 * demand_factor, PRICE_MIN, PRICE_MAX)`; `base(type)` jadvali admin sozlaydi; `demand_factor` shu niche'dagi o'rtacha narx va sotuvlardan. Agent faqat tavsiya beradi, qaror muallif va asoschi. Agent hech qachon "narx haqida qaror" qabul qilmaydi (mavjud `prompt_muhandisi.md` taqiqi saqlanadi).

### A.5 Narx va suiiste'molga qarshi cheklovlar

- Sinov xarajati: bitta versiyaga `max_cost_usd` (masalan 0.60), muallifga kuniga 5 ta topshirish, 30 kunda 3 marta rad etilgan muallif uchun qo'lda ko'rik.
- Xarajat `ai_calls` bilan bog'lanadi (`refId = versionId`), admin panelda "sinov xarajati" ko'rinadi.
- Provayder ishlamasa: `test_status = queued` da qoladi, qayta urinadi; **hech qachon soxta (mock) natija bilan isbot yaratmaydi** (F-03 bilan bir xil tamoyil).

### A.6 Idempotentlik kalitlari

| Amal | Kalit |
|---|---|
| Sinov vazifasi | `prompt-test:<versionId>` |
| Bitta run | UNIQUE `(version_id, run_index, model)` |
| Hisobot | UNIQUE `(version_id, agent_version)` |
| Nashr | `UPDATE prompts SET status='published' WHERE id=? AND status IN (...)` (holat CAS) |
| Bildirishnoma | `prompt:<id>:v<ver>:<event>` |

### A.7 Chekka holatlar

- Agent baholashi xato yoki vaqt tugadi -> `escalate`, nashr yo'q, muallifga "ko'rib chiqilmoqda".
- Muallif sinov davomida yangi versiya yuborsa: eski vazifa bekor (`superseded`), yangisi navbatga.
- Mavjud 3 isbotli prompt: eski nashr etilgan promptlar `none` badge bilan qoladi; bosqichma-bosqich qayta sinov (migratsiya, eng ko'p sotilganlardan).
- Tashqi model: run yo'q, `external_only`, belgi "Matni tekshirilgan", kafolat tekshiruvida (§B) isbotlar muallif yuklagan bo'lgani uchun tasdiq og'irroq.
- Takroriy matn/isbot (pHash) -> avtomatik `escalate` va moderatorga.
- Narx chegarasi: asoschi o'zi o'zgartirsa audit.
- Muallif isbotni almashtirishga urinadi -> yangi versiya, qayta sinov.

---

## B. 24 soatlik xaridor kafolati (pullik promptlar)

### B.1 Qoida (qisqa)

1. Faqat **pullik ochiq prompt** (`open_paid`) xaridi uchun. Yopiq retsept: texnik xatoda avtomatik qaytarish (mavjud mantiq, §7.7).
2. Xaridor xaridan keyin **24 soat** ichida (`purchase.created_at + 24h`, server vaqti, chegara kiritilgan) "natija isbotga mos emas" deb so'rov yuborishi mumkin.
3. So'rov dalil bilan: xaridorning o'z natijasi (rasm/video yoki matn), model, o'zgaruvchi qiymatlari. Ichki modelda ishlatgan bo'lsa, tizim dalilni o'zi biladi (loyiha yozuvi).
4. Agent dalilni tekshiradi. To'g'ri bo'lsa pul **xaridorga kredit sifatida qaytadi**, muallifning o'sha sotuvdan **kutilayotgan** ulushi bekor bo'ladi. Qaror noaniq bo'lsa admin hal qiladi.
5. Muallif daromadi kafolat oynasi tugamaguncha va **ochiq da'vo bo'lsa da'vo yopilmaguncha** hech qachon yechib olinadigan holatga o'tmaydi (hozirgi 14 kun >= 24 soat, ya'ni qoida allaqachon bajariladi; yangi: ochiq da'vo 14 kundan keyin ham ushlab turadi).

### B.2 Ma'lumotlar modeli

```
refund_claims (yangi)
  id uuid PK,
  purchase_id uuid UNIQUE FK,                -- bir xaridga BITTA da'vo (idempotentlik)
  buyer_id, prompt_id, version_id, creator_id,
  status: submitted | evidence_check | auto_approved | auto_rejected | needs_admin
          | approved | rejected | appealed | refunded | withdrawn | expired_unresolved,
  reason_code: mismatch | broken_vars | empty_output | wrong_model | other,
  reason_text text,
  buyer_evidence jsonb: { media_urls[], model, input_vars, project_id?, run_at, media_sha256[], phash[] },
  agent_verdict jsonb: { verdict: valid|invalid|uncertain, confidence 0..1, checks[], reasons[],
                         rerun_ids[], similarity_to_proof },
  decided_by: 'agent' | admin_user_id, decided_at, decision_reason text,
  amount_credits int (xarid narxi), creator_share_reversed int, platform_share_absorbed int,
  refund_ledger_key text, sla_due_at timestamptz (created + 24h),
  created_at, updated_at

prompt_purchases (o'zgarish)
  + status: active | refunded | revoked
  + guarantee_until timestamptz (= created_at + 24h)
  + version_id FK prompt_versions
  + channel text                              -- xarid kanali (hisobot uchun)
  INDEX/UNIQUE (user_id, prompt_id) hozirgidek; qayta xarid refunded dan keyin taqiqlanadi

creator_earnings (o'zgarish)
  status enum ga 'frozen' qo'shiladi (mavjud: pending, available, withdrawn, reversed)
  + frozen_by_claim_id FK null, + guarantee_until timestamptz
  qoida: pending->available o'tishi (payouts.mature, matureAll): WHERE guarantee_until <= now()
         AND NOT EXISTS ochiq da'vo

buyer_claim_stats (view yoki hisoblanadigan)
  buyer_id, claims_30d, claims_rejected_30d, claims_total, purchases_30d, claim_rate

claim_events (audit)        -- har o'tish yozuvi
  id, claim_id, from_status, to_status, actor, at, meta jsonb
```

`ledger_entries`: yangi yozuv (kredit qaytarish): `reason='refund'`, `pot='cash'`, `amount=+price`, `refId='prompt:<promptId>'`, `idempotencyKey='refund:<claimId>'`. Foydalanuvchi hamyon tarixida mavjud `wallet.tx.refund` ("Qaytarildi") ishlatiladi, nom bilan boyitiladi.

Platforma ulushi uchun `platform_ledger` (yangi, yengil ikki yoqlama hisob): `sale_fee`, `refund_fee_absorbed`; hozir platforma ulushi daftarda yo'q (F-16).

### B.3 Holatlar mashinasi (da'vo)

```
        ┌─ withdrawn (xaridor qaytarib oldi; muallif daromadi ozod)
submitted ─> evidence_check ─┬─ auto_approved ─> approved ─> refunded
                             ├─ auto_rejected ─> rejected ─> (appealed -> needs_admin)
                             └─ needs_admin ─┬─ approved -> refunded
                                             └─ rejected
(sla_due_at dan o'tib hal bo'lmasa) -> expired_unresolved -> admin ogohlantirishi
```

Terminal: `refunded`, `rejected` (apellyatsiyasiz), `withdrawn`. `appealed`: rad etilgan da'voga xaridor 24 soat ichida **bir marta** e'tiroz bildira oladi (yangi dalil) -> `needs_admin`.

### B.4 Oqim (qadamma-qadam)

1. **Yaratish** `POST /prompts/purchases/:purchaseId/claims` (xaridorning o'zi):
   - Tekshiruvlar (bitta tranzaksiyada, xaridor qatori `FOR UPDATE`, xarid qatori `FOR UPDATE`): xarid xaridorniki, `status=active`, `now <= guarantee_until`, da'vo yo'q (UNIQUE), `claims_30d < 3`, cooldown yo'q, narx > 0, muallif hisobi mavjud.
   - Dalil minimal: kamida 1 natija fayli yoki `project_id`; natija **xariddan keyin** yaratilgan bo'lishi (metadata yoki yuklash vaqti), pHash isbotlar bilan 0.9+ mos kelmasin (xaridor muallifning isbotini o'zinikidek yuklamasin).
   - `creator_earnings.status: pending -> frozen` (CAS, `frozen_by_claim_id = claim.id`).
   - `claim_events` + bildirishnomalar (B.7).
2. **Agent tekshiruvi** (vazifa `claim.check`, `dedupeKey: claim-check:<claimId>`): 
   - Dalil yaroqliligi: fayl ochiladi, bo'sh emas, dublikat emas, vaqt mos.
   - Taqqoslash: xaridor natijasi va prompt isbotlari (`prompt_test_runs` va muallif isbotlari) bo'yicha mazmuniy moslik (ko'rish modeli): "xaridor aytgan nuqson isbotda ham bormi?"
   - **Qayta ishga tushirish** (faqat ichki modelda): agent promptni xaridorning o'zgaruvchi qiymatlari bilan 3 marta ishga tushiradi; agar >=2 natija isbotga mos bo'lsa va xaridorniki mos kelmasa -> xaridorning o'z xatosi ehtimoli yuqori (`invalid`); agar 3 natijaning ham nuqsoni bo'lsa -> `valid`.
   - O'zgaruvchi xatosi (xaridor `[mahsulot]` ni bo'sh qoldirgan va h.k.) -> `invalid` + tushuntirish.
   - Natija: `{verdict, confidence, reasons}`.
   - Qaror qoidasi: `valid & confidence >= 0.85` -> `auto_approved`; `invalid & confidence >= 0.85` -> `auto_rejected`; qolgani `needs_admin`. Birinchi 2 hafta barcha da'volar `needs_admin` (agent faqat tavsiya beradi) va aniqlik o'lchanadi, so'ng chegaralar yoqiladi.
3. **Qaytarish** (`approved -> refunded`, bitta tranzaksiya):
   - `ledger_entries` ga `+price` cash (kalit `refund:<claimId>`, takrorlanmaydi).
   - `creator_earnings` (`purchase_id`): `frozen -> reversed` (CAS: `WHERE status IN ('pending','frozen')`).
   - `prompt_purchases.status = 'refunded'`; xaridor matnga kirishini yo'qotadi (qayta xarid taqiqlangan).
   - `prompts.sales_count - 1`; reyting/shikoyat hisoblagichlari yangilanadi (xaridorning reytingi bo'lsa og'irligi 0).
   - `platform_ledger`: platforma ulushi (`price - creator_amount`) yutiladi.
   - Bildirishnomalar.
4. **Rad etish**: `rejected`: `creator_earnings: frozen -> pending` (qolgan 14 kun hisobida), muallifga bildirishnoma, xaridorga sabab (tushunarli, o'zbekcha) + e'tiroz tugmasi.
5. **Oyna o'tdi**: 24 soatdan keyin da'vo yaratib bo'lmaydi (`409 GUARANTEE_EXPIRED`). Mavjud da'vo hal bo'lmaguncha ushlab turiladi (`expired_unresolved` faqat SLA ogohlantirishi).
6. **SLA**: da'vo 24 soat ichida hal bo'lishi kerak; 48 soatda admin ogohlantirishi; 72 soatda xaridorning tarixi toza bo'lsa va narx <= 100 kredit bo'lsa **avtomatik tasdiq** (xaridor foydasiga). Qiymat taxminiy; asoschi tasdiqlaydi.

### B.5 Suiiste'molga qarshi cheklovlar (xaridor bo'yicha)

| Qoida | Qiymat (taxminiy, beta ma'lumotlari bilan sozlanadi) |
|---|---|
| Da'vo soni | 30 kunda 3 tadan ko'p emas; hammasi 90 kunda 6 |
| Da'vo ulushi | >= 5 xariddan keyin da'volar/xaridlar > 30% bo'lsa avtomatik qaror o'chadi, faqat admin |
| Rad etilgan da'vo | 2 ta rad -> 30 kunlik "faqat admin" rejimi; 3 ta -> kafolat bu hisob uchun yopiladi, support orqali |
| Bir xil dalil | `media_sha256`/`phash` takrorlansa (boshqa da'voda ishlatilgan) -> avtomatik rad + belgilash |
| Prompt nusxalash | Xaridor matnni ko'rgan; "nusxalash"dan keyin qaytarishga haqli (spec F): shuning uchun kafolat faqat natija mos emasligiga, matn ko'rilganligiga emas. Matn xaridga kiradi, shu sababli qaytarishdan keyin xaridor matnni nusxalab ketmasligi uchun: nusxa olingan bo'lsa **ichki natija dalili majburiy**, va xaridorga ko'rinmas suv belgisi (§7.9-I) qo'yilgan. |
| Yangi akkaunt | 7 kundan yosh akkauntda avtomatik tasdiq o'chadi |
| Bir qurilma/IP | Ko'p akkauntdan ketma-ket da'vo -> admin |
| Muallif himoyasi | Bir promptda 30 kunda >= 3 upheld da'vo -> prompt avtomatik `hidden` + moderatorga (spec F); muallifning `trust` pasayadi; sotuvchi qarshi dalil yubora oladi (12 soat, ixtiyoriy) |

### B.6 Idempotentlik kalitlari

| Amal | Kalit |
|---|---|
| Da'vo yaratish | `UNIQUE(purchase_id)`; qayta bosish bir xil da'voni qaytaradi (200) |
| Agent vazifasi | `dedupeKey claim-check:<claimId>:<attempt>` (qayta tekshirishda attempt+1) |
| Qaytarish kredit | `ledger_entries.idempotency_key = refund:<claimId>` |
| Muallif daromadi bekor | holat CAS (`frozen/pending -> reversed`), qayta chaqirish o'zgarishsiz |
| Admin qarori | `claim.approve`/`claim.reject` + `requestId` (hozirgi `admin:<requestId>` modeli); holat o'tishi CAS |
| Bildirishnomalar | `claim:<id>:<event>` (takror yuborilmaydi) |
| Qayta xarid | `UNIQUE(user_id, prompt_id)` saqlanadi: qaytarilgan xarid qayta sotib olinmaydi |

### B.7 Bildirishnomalar

| Kim | Hodisa | Matn g'oyasi |
|---|---|---|
| Xaridor | Da'vo qabul qilindi | "So'rovingiz qabul qilindi. 24 soat ichida javob beramiz." |
| Xaridor | Tasdiqlandi | "X kredit qaytarildi. Sabab: ..." (tarixda "Qaytarildi: <Prompt nomi>") |
| Xaridor | Rad etildi | Aniq sabab, nima yetishmadi, "e'tiroz bildirish" tugmasi (bir marta) |
| Muallif | Da'vo ochildi | "Sotuv bo'yicha da'vo ochildi, ulush vaqtincha to'xtatildi" + qarshi dalil yuborish |
| Muallif | Qaytarildi | "-X kredit (sotuv bekor)", sabab, prompt statistikasi |
| Muallif | Rad etildi | "Da'vo rad etildi, ulush ozod bo'ldi" |
| Admin | Qaror kerak | navbat belgisi, SLA (24/48/72 soat) |

### B.8 Admin qaror yo'li

- Yangi `AdminAction`lar: `claim.approve`, `claim.reject`, `claim.escalate`; hammasi `AdminActionsService.execute` orqali (sabab majburiy, `audit_log`, `requestId` idempotentligi).
- Panel ("Kafolat da'volari"): chap tomonda prompt isboti va agent natijalari, o'ngda xaridor dalili, agent xulosasi (ishonch bahosi, sabablar), xaridor tarixi (da'vo ulushi), muallif tarixi (upheld soni), bir bosishda **Qaytarish / Rad etish / Qo'shimcha dalil so'rash**.
- Agent bilan kelishmovchilik loglanadi (agent aniqligi hisoboti): agentni sozlash uchun.
- Muallifga ham sezilarli xato qaytarishi mumkin bo'lgan holat: admin `approve` qilganda ulush `withdrawn` bo'lib bo'lgan bo'lsa (kafolat oynasidan keyingi "yaxshi niyat" qaytarish) -> `creator_debts` yozuvi (keyingi daromadlardan ushlanadi), chunki §B.1.5 bilan odatda bunday holat bo'lmaydi.

### B.9 Chekka holatlar

- **Xarid va tahrir**: xaridor `version_id` bilan bog'langan; muallif keyin matnni o'zgartirsa da'vo xaridor sotib olgan versiyaga qarab baholanadi.
- **Hisob o'chirilgan muallif**: da'vo baribir ishlaydi (daromad `reversed`, kredit xaridorga).
- **Muallif bloklangan/prompt yashirilgan**: kafolat saqlanadi; yashirilgan prompt uchun da'vo oynasi uzaytiriladi (xaridor oynasi hide vaqtidan boshlab 24 soat).
- **Parallel**: ikkita da'vo urinishi -> UNIQUE; xaridor qatori qulfi bilan bir vaqtda xarid/da'vo bir-birini kutadi; ikki admin bir vaqtda qaror -> CAS ikkinchisini `409` qiladi.
- **Daromad allaqachon `withdrawn`** (sotuv > 24 soat, admin kechiktirib tasdiqlagan): yuqoridagi `creator_debts`.
- **Referral/95%**: qaytarishda ulush foizi `earning.share_pct` bo'yicha, platformaning ulushi har ikki holatda xaridorga to'liq qaytadi.
- **Bonus kredit**: pullik xarid doim cash; qaytarish ham cash.
- **Kredit qaytarishdan keyin ishlatib yuborilgan**: muammo emas (qaytarish yangi grant).
- **Promo/chegirma**: narx `price_credits` snapshot'i bilan qaytariladi (hozir xarid to'liq narxda).
- **Soat**: faqat server UTC vaqti; foydalanuvchiga "N soat qoldi" soni ko'rsatiladi (zona muammosi yo'q).
- **Dalil soxta**: pHash/metadata mos kelmasa `auto_rejected` va xaridorning ishonch bahosi pasayadi; qasddan algʻovlik takrorlansa kafolat yopiladi.
- **Tashqi model**: agent qayta ishga tushira olmaydi, faqat dalil va isbot taqqoslanadi; shuning uchun `confidence` pastroq, ko'proq `needs_admin`.
- **Matn-promptlar (ChatGPT/Claude)**: "natija" subyektiv; dalil sifatida chat skrinshoti + o'zgaruvchilar talab qilinadi; avtomatik tasdiq o'chiq, faqat admin.
- **Qonun/to'lov provayderi**: kredit qaytarish pul qaytarish emas (§14.1.6); lekin foydalanuvchi haqiqiy pul talab qilsa (qonun) alohida admin yo'li va `payment.refund` (Stars `refundStarPayment`, Click/Payme tomonidan bekor qilish) kerak (F-04 bilan birga).

### B.10 Amalga oshirish tartibi (taklif)

1. `prompt_versions`, `prompt_purchases.status/guarantee_until/version_id`, `creator_earnings.frozen`, `refund_claims`, `claim_events`, `platform_ledger` migratsiyalari.
2. `RefundService` (yaratish, CAS o'tishlar, daftar yozuvi), `payouts.mature` shartini yangilash.
3. Agent `claim_check` (mavjud AI/agents infratuzilmasi, `agents/` papkasi) va `prompt_test`.
4. Admin amallari va panel; bildirishnomalar; matn yangilanishi (§F-23).
5. Avval F-01, F-03, F-04 P0 tuzatishlari (kafolat ular tuzatilmasdan ishonchli ishlamaydi).

---

# 4-QISM. Cheklovlar va tekshirilmaganlar

- Kod ishga tushirilmadi, testlar yurgizilmadi; barcha topilmalar kodni o'qishdan.
- Haqiqiy ma'lumotlar bazasi, production sozlamalari (AI kalitlari qo'yilganmi), to'lov provayderi shartnomalari ko'rilmadi. F-03 ning "production'da mock" qismi, kalitlar qo'yilmagan holatga bog'liq.
- Fiskal chek, to'lov litsenziyasi, soliq (§14.6, §7.9-G) yuridik masala, bu audit doirasidan tashqari.
- Stars kursi va kanal komissiyalari tekshirilmadi (2-bo'lim, iqtisodiy eslatma).
- `web/` faqat xarid ekrani va `ref` qidiruvi bo'yicha ko'rildi; boshqa ekranlar (masalan kafolat ko'rsatuvi) to'liq tekshirilmadi.
- Admin paneli (Stitch) hali amalga oshirilmagan qismlari bor deb hisoblandi; ro'yxatdagi amallar faqat `admin.controller.ts` dagilardir.
