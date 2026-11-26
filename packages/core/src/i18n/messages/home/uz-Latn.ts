// home — uz-Latn is the source of truth: copy must match the Stitch screens exactly.
// Keys start with 'home.'. Add the same key to all four locale files.
export const uzLatn = {
  'home.greeting': 'Salom, {name}',
  'home.title': 'Bugun nima yaratamiz?',
  'home.search': 'Prompt, shablon yoki mavzu qidiring',
  'home.quick.video': "G'oyadan video",
  'home.quick.enhance': 'Promptni kuchaytirish',
  'home.quick.plan': 'Blog rejasi',
  'home.section.forYou': 'Siz uchun',
  'home.section.popular': 'Ommabop promptlar',
  'home.section.weeklyTrend': 'Haftalik trend',
  'home.section.seasonal': "Mavsumiy to'plam",
  'home.search.title': 'Qidiruv',
  'home.notifications.title': 'Bildirishnomalar',
} as const;

export type Key = keyof typeof uzLatn;
