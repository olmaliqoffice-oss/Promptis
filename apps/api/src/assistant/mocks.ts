import type { Action, CardBody } from './cards';
import type { ProfileContext } from './system-prompts';

/**
 * Deterministic mock cards (used only when no text-AI key is configured). They are built from the
 * brand profile and the request so the app is usable and demo-able offline; `seed` (hash of the
 * user prompt) rotates the content so "Boshqa variant" visibly changes.
 */

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
const rot = <T>(list: readonly T[], seed: number, i = 0): T => list[(seed + i) % list.length]!;
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n).trimEnd() : s);

const FORMATS = ['reels', 'carousel', 'reels', 'post', 'reels', 'stories'] as const;
const GOALS = ['obunachi', 'saqlash', 'sotuv', 'ishonch', 'izoh'];
const TIMES = ['19:00', '12:30', '20:00', '08:30', '19:30', '21:00'];

const HOOKS = [
  { formula: 'Vaqt qisqarishi', text: (t: string) => `Oldin ${t} uchun 2 soat ketardi. Endi 15 daqiqa.`, on: '2 SOAT → 15 DAQIQA' },
  { formula: 'Hech kim aytmaydi', text: (t: string) => `Hech kim aytmaydi: ${t}da eng ko'p pul shu yerda yo'qoladi.`, on: 'HECH KIM AYTMAYDI' },
  { formula: "Salbiy buyruq", text: (t: string) => `${t} haqida "chegirma" deb yozishni to'xtating. O'rniga narxni ko'rsating.`, on: "CHEGIRMANI TO'XTATING" },
  { formula: "Raqamli ro'yxat", text: (t: string) => `${t}: 3 ta xato. Uchinchisini deyarli hamma qiladi.`, on: '3 TA XATO' },
  { formula: 'Aynan savol', text: () => `"Narxi qancha?" Buni har kuni 20 marta so'rashadi. Javob shu.`, on: 'NARXI QANCHA?' },
  { formula: 'Oldin/keyin', text: (t: string) => `Chap tomonda oldingi ${t}. O'ngda bugungisi. Farq bitta narsada.`, on: 'OLDIN / KEYIN' },
  { formula: 'Kvitansiya', text: () => `30 kun har kuni Reels joyladim. Mana haqiqiy raqamlar.`, on: '30 KUN, RAQAMLAR' },
  { formula: 'Ruxsat', text: () => `Sizga qimmat kamera kerak emas. Telefon va deraza yorug'i yetadi.`, on: 'KAMERA KERAK EMAS' },
  { formula: 'Chaqiruv', text: (t: string) => `${t} egalari, siz e'tibor bermagan narsa shu.`, on: "E'TIBOR BERING" },
  { formula: 'Darhol harakat', text: () => `Qo'lingizdagi ishni to'xtatmang, shunchaki buni ko'ring.`, on: "BUNI KO'RING" },
  { formula: 'Muddat', text: () => `Bayramgacha 10 kun qoldi. Buyurtmani hozir yig'ing.`, on: '10 KUN QOLDI' },
  { formula: 'Bellashuv', text: () => `Narxni yozish va yozmaslik. 2 hafta sinadim, farq katta.`, on: "NARX: HA YOKI YO'Q" },
];

function topicOf(p: ProfileContext): string {
  return clip(p.topic?.trim() || p.name?.trim() || 'biznesingiz', 40);
}

function plan30(p: ProfileContext, seed: number): CardBody<'plan30'> {
  const perWeek = Math.min(Math.max(p.postsPerWeek ?? 3, 1), 9);
  const count = Math.min(Math.max(Math.round((perWeek * 30) / 7), 4), 40);
  const t = topicOf(p);
  const angles = [
    `Mijoz eng ko'p so'raydigan savol: ${t}`,
    `${t}: sahna ortida bir kun`,
    `Narx qanday shakllanadi (ochiq raqamlar)`,
    `Bitta mijozning hikoyasi`,
    `Yangi taklif: haftaning maxsus mahsuloti`,
    `3 ta xato va ularni qanday tuzatdik`,
    `Oldin va keyin: natija suratda`,
    `Jamoa bilan tanishuv`,
  ];
  const items = Array.from({ length: count }, (_, i) => {
    const day = Math.min(30, Math.max(1, Math.round(((i + 0.5) * 30) / count)));
    const h = rot(HOOKS, seed, i);
    return {
      day,
      format: FORMATS[(seed + i) % FORMATS.length]!,
      topic: rot(angles, seed, i),
      hook: h.text(t),
      goal: rot(GOALS, seed, i),
      time: rot(TIMES, seed, i),
    };
  });
  return {
    title: '30 kunlik reja',
    summary: `Haftasiga ${perWeek} ta post: ko'pi Reels (yangi auditoriya uchun), karusel va stories obunachilar bilan aloqa uchun. Har hafta bitta isbot, bitta o'rgatuvchi va bitta taklif posti.`,
    items,
  };
}

function hooks10(p: ProfileContext, seed: number): CardBody<'hooks10'> {
  const t = topicOf(p);
  return {
    title: '10 ta hook',
    hooks: Array.from({ length: 10 }, (_, i) => {
      const h = rot(HOOKS, seed, i);
      return { formula: h.formula, text: h.text(t), on_screen: h.on };
    }),
  };
}

function reels(p: ProfileContext, seed: number, ask: string): CardBody<'reels_script'> {
  const t = topicOf(p);
  const h = [rot(HOOKS, seed, 0), rot(HOOKS, seed, 3), rot(HOOKS, seed, 6)];
  return {
    title: clip(ask || `${t}: Reels`, 80),
    duration_s: 24,
    hooks: h.map((x) => x.text(t)),
    scenes: [
      { voiceover: h[0]!.text(t), on_screen_text: h[0]!.on, visual: 'Yaqin plan: mahsulot qo\'lda, kamera tez yaqinlashadi', duration_s: 3 },
      { voiceover: 'Ko\'pchilik buni oxirgi o\'ringa qo\'yadi, mijoz esa aynan shunga qaraydi.', on_screen_text: 'MIJOZ SHUNGA QARAYDI', visual: 'Peshtaxta yoki ish joyi, umumiy plan', duration_s: 4 },
      { voiceover: 'Birinchi qadam: narxni yashirmang, rasm ostiga yozing.', on_screen_text: 'NARXNI YOZING', visual: 'Telefon ekranida post, narx ko\'rinadi', duration_s: 4 },
      { voiceover: 'Ikkinchi qadam: bitta mahsulot, bitta kadr, kunduzgi yorug\'.', on_screen_text: 'BITTA KADR', visual: 'Deraza oldida mahsulot surati olinmoqda', duration_s: 4 },
      { voiceover: 'Uchinchi qadam: izohdagi savolga 10 daqiqada javob bering.', on_screen_text: '10 DAQIQADA JAVOB', visual: 'Qo\'l telefon ekranida javob yozmoqda', duration_s: 4 },
      { voiceover: 'Hammasi shu. To\'liq ro\'yxat kerak bo\'lsa, izohga "RO\'YXAT" deb yozing.', on_screen_text: "IZOHGA: RO'YXAT", visual: 'Kameraga qarab tabassum, mahsulot yonida', duration_s: 5 },
    ],
    caption: `Izohga "RO'YXAT" deb yozing, to'liq qadamlarni yuboraman.\n\n${t} uchun Instagram'da buyurtma ko'paytirishning 3 ta oddiy qadami: narx, yorug'lik va tez javob.`,
    cta: 'Izohga "RO\'YXAT" deb yozing',
  };
}

function post(p: ProfileContext, seed: number): CardBody<'post_text'> {
  const t = topicOf(p);
  const h = rot(HOOKS, seed, 1);
  return {
    title: 'Post matni',
    first_line: clip(h.text(t), 125),
    body: `Biz ham avval shunday qilardik. Har kuni post, lekin buyurtma o'sha-o'sha.\n\nKeyin bitta narsani o'zgartirdik: har postda narx va buyurtma qilish yo'li aniq yozildi.\n\nBir oyda DM'dagi "narxi qancha?" savollari kamaydi, buyurtmalar esa {raqamingiz} taga oshdi.`,
    cta: 'Saqlab qo\'ying, keyingi postingizda sinab ko\'ring.',
    hashtags: ['#toshkent', '#kichikbiznes', '#smmuz'],
  };
}

function carousel(p: ProfileContext, seed: number): CardBody<'carousel'> {
  const t = topicOf(p);
  const tips = ['Narxni ochiq yozing', 'Bitta kadr, bitta mahsulot', 'Kunduzgi yorug\'', 'Tez javob bering', 'Mijoz fikrini ko\'rsating', 'Bitta chaqiriq'];
  const mid = Array.from({ length: 4 }, (_, i) => ({ headline: rot(tips, seed, i), text: 'Bitta aniq qadam: bugun 10 daqiqada qilsa bo\'ladi.' }));
  return {
    title: 'Karusel',
    slides: [
      { headline: `${clip(t, 24)}: 4 ta qoida`, text: 'Buyurtmani ko\'paytirgan oddiy qadamlar.' },
      { headline: 'Nega post ishlamayapti', text: 'Odamlar ko\'radi, lekin nima qilishni bilmaydi.' },
      ...mid,
      { headline: 'Qisqasi', text: mid.map((m) => m.headline).join(' · ') },
      { headline: 'Saqlab qo\'ying', text: 'Keyingi postdan oldin qayta oching.' },
    ],
    caption: `${clip(t, 40)} uchun 4 ta qoida, birinchisini ko'pchilik o'tkazib yuboradi.\n\nSaqlab qo'ying va keyingi postda sinab ko'ring.\n\n#toshkent #kichikbiznes #smmuz`,
  };
}

function stories(p: ProfileContext): CardBody<'stories'> {
  const t = topicOf(p);
  return {
    title: 'Stories ketma-ketligi',
    frames: [
      { text: 'Bugun sizga bir sir ochamiz', visual: `${t}: ertalabki tayyorgarlik`, sticker: 'none' },
      { text: 'Qaysi biri yoqadi?', visual: 'Ikki mahsulot yonma-yon', sticker: 'poll', sticker_text: 'Qaysi biri? | Birinchisi | Ikkinchisi' },
      { text: 'Savolingiz bormi?', visual: 'Jamoa ishlayotgan payt', sticker: 'question', sticker_text: 'Bizdan nima so\'ramoqchisiz?' },
      { text: 'Bugun 19:00 gacha buyurtmaga sovg\'a', visual: 'Tayyor mahsulot qadoqda', sticker: 'countdown', sticker_text: '19:00 gacha' },
    ],
  };
}

function hashtags(p: ProfileContext): CardBody<'hashtags'> {
  const t = (p.topic ?? 'biznes').toLowerCase().replace(/[^a-z0-9]+/gi, '').slice(0, 20) || 'biznes';
  return {
    title: 'Heshteglar',
    broad: ['#uzbekistan', '#instagramuz', '#biznes'],
    niche: [`#${t}`, `#${t}toshkent`, '#mahalliybrend'],
    local: ['#toshkent', '#tashkent', '#chilonzor'],
    pick: [`#${t}`, '#toshkent', '#mahalliybrend'],
    search_terms: [`${clip(p.topic ?? 'biznes', 30)} Toshkent`, 'yetkazib berish Toshkent'],
  };
}

function bio(p: ProfileContext): CardBody<'bio'> {
  const t = clip(p.topic ?? 'Biznesingiz', 50);
  return {
    title: 'Bio variantlari',
    variants: [
      { text: `${t}\nToshkent bo'ylab yetkazib berish 60 daqiqada\nBuyurtma: DM yoki pastdagi havola`, why: 'Nima, qayerda va qanday buyurtma qilish birinchi qarashda ko\'rinadi.' },
      { text: `${t} | {raqamingiz}+ mamnun mijoz\nHar kuni yangi taklif stories'da\nBuyurtma 👇`, why: 'Ishonch raqami va stories\'ga sabab beradi.' },
      { text: `${t}\nNarxlar ochiq, sifat kafolatli\nManzil va buyurtma: havolada`, why: 'Narx savollarini oldindan yopadi.' },
    ],
  };
}

function strategy(p: ProfileContext): CardBody<'strategy'> {
  const t = topicOf(p);
  return {
    title: 'Blog strategiyasi',
    positioning: `${t}: ${p.audience ?? 'mahalliy mijozlar'} uchun tez, ochiq narxli va ishonchli tanlov. Raqobatchilardan farqi: jarayon va narx ochiq ko'rsatiladi.`,
    pillars: [
      { name: 'Sahna ortida', description: 'Qanday tayyorlanadi, kim qiladi', example: 'Ertalab 7:00 dagi tayyorgarlik Reels' },
      { name: "O'rgatish", description: 'Mijoz bugun qo\'llay oladigan bitta maslahat', example: '3 ta xato karuseli' },
      { name: 'Isbot', description: 'Mijoz fikri va raqamlar', example: 'Bir haftalik buyurtmalar soni' },
      { name: 'Taklif', description: 'Nima sotasiz, narxi va qanday olish', example: 'Hafta taklifi stories bilan' },
    ],
    rhythm: `Haftasiga ${p.postsPerWeek ?? 3} ta post: kamida 2 tasi Reels, 1 ta karusel; har kuni 3–5 ta stories.`,
    growth: ['Yaqin bizneslar bilan birgalikdagi Reels', 'Har bir izohga 1 soat ichida javob', 'Telegram kanalga Reels\'dan havola (bio orqali)', "Oyiga bitta o'yin yoki sovg'a"],
  };
}

export function mockCard(action: Action, p: ProfileContext, prompt: string): CardBody<Action> {
  const seed = hash(prompt);
  const ask = prompt.split('\n')[0]?.replace(/^.*Mavzu\/izoh:\s*/, '') ?? '';
  switch (action) {
    case 'plan30':
      return plan30(p, seed);
    case 'hooks10':
      return hooks10(p, seed);
    case 'reels_script':
      return reels(p, seed, ask.includes('ssenariysi yozib ber') ? '' : ask);
    case 'post_text':
      return post(p, seed);
    case 'carousel':
      return carousel(p, seed);
    case 'stories':
      return stories(p);
    case 'hashtags':
      return hashtags(p);
    case 'bio':
      return bio(p);
    case 'strategy':
      return strategy(p);
    case 'chat':
      return {
        title: clip(ask || 'Javob', 60),
        text: `${topicOf(p)} uchun qisqa javob: avval bitta aniq maqsad tanlang (masalan, haftasiga 10 ta buyurtma), keyin har postni shu maqsadga bog'lang. Reels'da birinchi 2 soniyada natijani ko'rsating, caption'da bitta chaqiriq qoldiring.`,
      };
  }
}
