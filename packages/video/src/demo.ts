import type { StudioVideoProps, TemplateStyle } from './types';

function svg(c1: string, c2: string, label: string): string {
  const s = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#g)"/><text x="540" y="960" font-size="90" text-anchor="middle" fill="#1F1B16" font-family="Arial">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(s)}`;
}

/** Studio preview props (no network, no files). */
export function demoProps(style: TemplateStyle): StudioVideoProps {
  return {
    style,
    format: '9:16',
    hook: "Toshkentda eng yumshoq lag'mon qayerda?",
    scenes: [
      { id: 's1', src: svg('#FFE7A3', '#FE5A35', '1'), mediaType: 'image', durationS: 3, onScreenText: "Yangi lag'mon menyusi", voiceover: "Assalomu alaykum, bugun sizga yangi mazali lag'mon menyusini ko'rsatamiz." },
      { id: 's2', src: svg('#D9E8FF', '#7C5CFF', '2'), mediaType: 'image', durationS: 3, onScreenText: "Qo'lda cho'zilgan", voiceover: "Har bir tola oshpazimiz qo'lida cho'ziladi." },
      { id: 's3', src: svg('#E3F8F1', '#1FBF95', '3'), mediaType: 'image', durationS: 3, onScreenText: 'Bugunoq keling!', voiceover: 'Chilonzordagi kafemizga bugunoq tashrif buyuring.' },
    ],
    subtitles: { enabled: true, style: 'karaoke', position: 'bottom' },
    music: { src: null, volume: 80 },
    watermark: true,
    aiBadge: true,
  };
}
