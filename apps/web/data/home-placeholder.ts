// Sample content until the prompts module exists. Images are CSS gradients (no external URLs).
export interface PromptCard {
  id: string;
  title: string;
  author: string;
  price: number; // credits
  proven: boolean; // result verified by a proof run
  gradient: string;
}
export interface TemplateCard {
  id: string;
  title: string;
  length: string;
  price: number;
  gradient: string;
}
export interface CreatorCard {
  id: string;
  name: string;
  handle: string;
  prompts: number;
  gradient: string;
}
export interface CollectionCard {
  id: string;
  title: string;
  count: number;
  gradient: string;
}

const g = (a: string, b: string) => `linear-gradient(135deg, ${a}, ${b})`;

export const nichePrompts: PromptCard[] = [
  { id: 'n1', title: "Do'kon uchun Reels e'lon", author: 'Madina K.', price: 8, proven: true, gradient: g('#FE5A35', '#7C5CFF') },
  { id: 'n2', title: 'Kafe menyusi taqdimoti', author: 'Jasur T.', price: 5, proven: true, gradient: g('#FFD50A', '#FE5A35') },
  { id: 'n3', title: "Go'zallik saloni aksiyasi", author: 'Nigora A.', price: 6, proven: false, gradient: g('#7C5CFF', '#2E8CFE') },
  { id: 'n4', title: 'Kiyim kolleksiyasi lookbook', author: 'Dilshod R.', price: 10, proven: true, gradient: g('#2E8CFE', '#3EE6C2') },
];

export const trendingPrompts: PromptCard[] = [
  { id: 't1', title: 'Mahsulot 360° aylanishi', author: 'Sardor M.', price: 12, proven: true, gradient: g('#7C5CFF', '#FE5A35') },
  { id: 't2', title: 'Oshxona retsepti: 30 soniya', author: 'Malika S.', price: 7, proven: true, gradient: g('#FE5A35', '#FFD50A') },
  { id: 't3', title: 'Ofis hayoti vlogi', author: 'Bobur Q.', price: 4, proven: false, gradient: g('#2E8CFE', '#7C5CFF') },
  { id: 't4', title: 'Sayohat montaji: Samarqand', author: 'Zarina N.', price: 9, proven: true, gradient: g('#3EE6C2', '#2E8CFE') },
];

export const newTemplates: TemplateCard[] = [
  { id: 'm1', title: 'Mahsulot taqdimoti', length: '15 s', price: 25, gradient: g('#FE5A35', '#7C5CFF') },
  { id: 'm2', title: "Do'kon ochilishi", length: '30 s', price: 50, gradient: g('#FFD50A', '#FE5A35') },
  { id: 'm3', title: 'Mijoz fikrlari', length: '20 s', price: 35, gradient: g('#2E8CFE', '#3EE6C2') },
  { id: 'm4', title: 'Oldin va keyin', length: '15 s', price: 25, gradient: g('#7C5CFF', '#2E8CFE') },
];

export const topCreators: CreatorCard[] = [
  { id: 'c1', name: 'Madina Karimova', handle: '@madina_k', prompts: 42, gradient: g('#FE5A35', '#FFD50A') },
  { id: 'c2', name: 'Jasur Toshmatov', handle: '@jasur_t', prompts: 31, gradient: g('#7C5CFF', '#2E8CFE') },
  { id: 'c3', name: 'Nigora Abdullayeva', handle: '@nigora_a', prompts: 27, gradient: g('#3EE6C2', '#2E8CFE') },
  { id: 'c4', name: 'Dilshod Rahimov', handle: '@dilshod_r', prompts: 19, gradient: g('#FFD50A', '#7C5CFF') },
];

export const seasonalCollections: CollectionCard[] = [
  { id: 's1', title: "Navro'z aksiyalari", count: 18, gradient: g('#3EE6C2', '#FFD50A') },
  { id: 's2', title: 'Ramazon va Hayit', count: 24, gradient: g('#7C5CFF', '#3EE6C2') },
  { id: 's3', title: "Yangi yil sovg'alari", count: 21, gradient: g('#2E8CFE', '#7C5CFF') },
  { id: 's4', title: 'Qora juma chegirmalari', count: 15, gradient: g('#FE5A35', '#7C5CFF') },
];
