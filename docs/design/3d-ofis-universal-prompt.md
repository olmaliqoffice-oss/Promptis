# 3D AI agentlar ofisi — istalgan AI uchun bitta prompt

> Ishlatish: pastdagi blokni to'liq nusxalab **Claude** (claude.ai, Artifacts yoqilgan) yoki **Gemini** (gemini.google.com → Canvas) ga yuboring. Natija — bitta HTML fayl; Canvas/Artifact ichida darhol ochiladi yoki faylni saqlab brauzerda oching.
> Boshida `[KOMPANIYA NOMI]` va qavat nomlarini o'zingizniki bilan almashtiring (ixtiyoriy).
> Maslahat: birinchi natijadan keyin "Continue improving: …" deb bitta aniq narsani so'rang (masalan, "make the characters more detailed").

```
You are a senior team in one: a three.js graphics engineer, a 3D environment artist, a character animator, a simulation/AI-behaviour programmer and a UI designer. Build a single self-contained HTML file: a beautiful, living 3D office building where AI agents work — the kind of scene that makes people stop scrolling on Instagram.

COMPANY: "[KOMPANIYA NOMI]" — an AI company whose staff are AI agents. UI language: Uzbek (Latin) exactly as written below.

TECH RULES (strict):
- One HTML file. Only three.js r160 from a CDN via an import map:
  {"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}
  Use OrbitControls, RoomEnvironment (PMREM) for reflections, EffectComposer + UnrealBloomPass (night only). No other libraries, no external models, textures or images — everything procedural (geometry + canvas textures), so it works offline in any chat preview.
- renderer: antialias, ACESFilmicToneMapping, SRGB output, soft PCF shadows (sun only), pixelRatio ≤ 1.5. Must run smoothly (≥ 45 fps) on a laptop; reuse geometries/materials, use InstancedMesh for repeated props.
- Complete, working code only. No placeholders, no "TODO", no "add more here". If something is too heavy, simplify it rather than leave it out.

THE BUILDING:
- Modern 3-storey office, ~24×14 m footprint, 3.6 m per floor: light concrete slabs, warm wood accents, slim black mullions, glass curtain wall (MeshPhysicalMaterial, transmission-like transparency) so life inside is visible. Flat roof with a big illuminated sign "[KOMPANIYA NOMI]" (canvas texture) and five coloured dots (#FE5A35 #7C5CFF #FFD50A #2E8CFE #1FBF95) as the logo. Entrance canopy, plaza with trees (stylised but elegant), benches, street lamps, soft grass, sky gradient.
- Floor 1 "1-qavat · Mijozlar bo'limi": reception desk, sofa waiting area, 4 desks.
- Floor 2 "2-qavat · AI markazi": open-plan desks with monitors, a meeting table, a big wall screen with an animated chart (canvas texture updated every second).
- Floor 3 "3-qavat · Boshqaruv": a glass server room with 5 racks whose LED grids blink (emissive), a finance desk, the Secretary ("Kotib") desk right in front of the glass corner office "Boshliq xonasi" (big desk, empty executive chair, city view).
- A glass ELEVATOR shaft with a cabin that really moves between floors with doors that open/close, plus a staircase.
- Each desk: chair, monitor with a glowing screen (emissive canvas texture showing tiny moving lines of text/graphs), keyboard, a plant or mug. Coffee corner with a machine on floor 2.

THE AGENTS (12 characters):
- Stylised but premium humanoids built from primitives (capsule body, sphere head, cylinder limbs with elbow/knee joints, hair shapes, different outfit colours per department). Name tag above each (CSS2DRenderer or canvas sprite) with name + current status, and a coloured status ring on the floor (green working, yellow walking, blue meeting, red error).
- Names/roles: Floor 1 — "Qabulxona", "Tahlilchi", "Tekshiruvchi", "Operator"; Floor 2 — "Prompt muhandisi", "Montaj nazoratchisi", "Moderator", "Kontent muharriri"; Floor 3 — "Server muhandisi", "Buxgalter", "Marketolog", "Kotib".
- Animation: procedural walk cycle (swinging arms/legs, slight head bob), sitting pose with typing hands, standing talk gesture, drinking coffee. Smooth turning (slerp), no sliding feet.
- Navigation: per floor a waypoint graph (desks, coffee, meeting table, elevator door, stairs); shortest path with Dijkstra; agents avoid walking through walls/desks.
- Daily-life state machine per agent: work at desk (most of the time) → sometimes coffee → sometimes chat with a neighbour (speech bubble with short Uzbek phrases like "Yangi buyurtma keldi", "Test o'tdi ✓", "Hisobot tayyor") → back to work.

THE STORY (the "wow" loop people must see):
1. Every ~8–15 s a random agent on floors 1–2 finishes a task: a small glowing paper card appears in its hand with a result ("12 ta prompt sinovdan o'tdi", "3 ta shubhali hisob", "Video #5521 tayyor", "Yangi mijoz: kafe").
2. It walks to the elevator, waits, the cabin arrives, doors open, it rides to floor 3 (visible inside the moving glass cabin), walks to the Kotib and hands over the card (card flies into the Kotib's tray; counter "Kotibda: N ta natija").
3. Every 5 cards (or 40 s) the Kotib stands up, walks into the Boshliq xonasi, and a large speech bubble shows a short summary built from the real collected cards, e.g. "Bugun: 3 ta yangi mijoz, 12 ta prompt tekshirildi, 1 ta xato tuzatildi. 2 ta tasdiq kerak." Then returns.

UI (HTML overlay, clean and modern, Inter font from Google Fonts with system fallback):
- Top bar: title "[KOMPANIYA NOMI] HQ", tabs "Bino | 1-qavat | 2-qavat | 3-qavat", and toggle "Kun | Tun".
- "Bino": 3/4 exterior view; hovering a floor highlights it. Clicking a floor (or tab) smoothly flies the camera inside (GSAP-like easing written by hand) and fades/hides the floors above so the floor is fully visible.
- Right panel (collapsible; becomes a bottom sheet under 700 px): "Kotib xulosasi" (latest summaries, newest first), "Tasdiq kutmoqda" cards with "Tasdiqlash" / "Rad etish" buttons (approving makes the Boshliq xonasi desk pile shrink), "Jonli tasma" (timestamped events), KPI chips (Bugun natijalar, Faol agentlar, Lift reyslari).
- Clicking an agent or its tag flies the camera to it and shows a card: role, status, current task, today's count. Button "Binoga qaytish".
- Day look: warm sun, long soft shadows, bright sky. Night look: dark blue sky, glowing windows, emissive monitors and signs with bloom, street lamps on.
- Loading screen with a progress bar while the scene builds; friendly message if WebGL is unavailable.
- A small "🎬 Kino rejimi" button: automatic cinematic camera tour (exterior orbit → fly into floor 1 → follow an agent into the elevator → floor 3 → Kotib summary moment), perfect for screen-recording a vertical video. Also make the canvas fit a 9:16 frame nicely when the window is narrow.

QUALITY BAR: it must look like a real, warm, premium architectural visualisation, not a toy. Good proportions (desk 0.75 m, door 2.1 m, people ~1.75 m), consistent scale, no z-fighting, no agents inside walls, readable text. Before you output, mentally test: page loads with no console errors; every button works; the elevator story loop runs forever without agents getting stuck.

OUTPUT: only the complete HTML file in one code block (no explanations before it). After the code, add 3 short lines in Uzbek: how to open it, how to start "Kino rejimi", and how to record it.
```

## Kontent uchun maslahat
- Ekran yozuvi: brauzer oynasini telefon o'lchamiga toraytiring (9:16), "🎬 Kino rejimi" ni bosing va yozib oling.
- Videoga caption g'oyasi: "Men kompaniyamni AI agentlarga topshirdim — mana ularning ofisi 👇 Promptni olish uchun «OFIS» deb yozing."
- Natija har safar biroz farq qiladi: Claude yoki Gemini'ning eng kuchli modelini tanlang — natija yaxshiroq bo'ladi. Bir martada mukammal chiqmasa, xatoni aynan yozib "fix: …" deb qayta so'rang.
