// studio — uz-Latn is the source of truth: copy must match the Stitch screens exactly.
// Keys start with 'studio.'. Add the same key to all four locale files.
export const uzLatn = {
  'studio.title': 'Yaratish markazi',
  'studio.hub.heading': 'Nimadan boshlaymiz?',
  'studio.wizard': 'Video yaratish',
  'studio.idea.title': 'Video nima haqida?',
  'studio.script.title': 'Ssenariy',
  'studio.style.title': 'Video uslubini tanlang',
  'studio.voice.title': 'Ovozni tanlang',
  'studio.voices.title': 'Barcha ovozlar',
  'studio.music.title': 'Musiqa va subtitr',
  'studio.review.title': "Ko'rib chiqish",
  'studio.progress.title': 'Videongiz tayyorlanmoqda',
  'studio.result.title': 'Instagram uchun tayyor',
  'studio.failed.title': 'Video chiqmadi',
} as const;

export type Key = keyof typeof uzLatn;
