# 3D AI agentlar ofisi — istalgan AI uchun prompt to'plami (v2)

> Ishlatish: **1-prompt**ni Claude (Artifacts) yoki Gemini (Canvas) ga yuboring → natija bitta HTML fayl, brauzerda ikki marta bosib ochiladi. Keyin **2, 3, 4** — yaxshilash promptlarini ketma-ket yuboring (har biri oldingi natijani kuchaytiradi). `[KOMPANIYA NOMI]` ni almashtiring.

## 1-PROMPT — asosiy (to'liq ishlaydigan bino)

```
ROLE: You are an award-winning creative-technology studio in one person: lead three.js engineer, architectural-visualisation artist, character animator, gameplay/AI-behaviour programmer, motion designer and UI designer. You ship flawless, finished work.

GOAL: One self-contained HTML file that opens by double-click in Chrome (also from file://) and shows a breathtaking, living 3D office building where AI agents work. It must look like a premium architectural render that came alive — the kind of scene that stops people scrolling on Instagram.

COMPANY: "[KOMPANIYA NOMI]". All on-screen text in Uzbek (Latin), exactly as written here.

HOW YOU WORK (do this silently, then output only the file):
1. Plan the file structure first: CONFIG → materials/texture factory → building → props (instanced) → characters (rig factory) → navigation graph → behaviour state machines → elevator controller → story director → camera director → UI → main loop.
2. Write compact, data-driven code (arrays of desks/agents/waypoints, helper functions) so the whole file fits in ONE answer. Never truncate, never write "...", "TODO" or "add more". If budget gets tight, simplify details, never drop systems.
3. Self-review before answering: imports resolve, no undefined variables, no console errors, every button wired, elevator loop can run 30 minutes without an agent getting stuck.

TECH (strict):
- <script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}</script> then <script type="module">. Use: OrbitControls, RoomEnvironment+PMREMGenerator, EffectComposer, RenderPass, UnrealBloomPass, OutputPass, CSS2DRenderer. Nothing else; no external models/images/fonts files (Google Font "Inter" via <link> is ok, with system fallback).
- All textures procedural on <canvas>: concrete (noise), oak wood (grain stripes), carpet, terrazzo floor, monitor screens (animated text/charts), signage. Set colorSpace correctly.
- Renderer: antialias, ACESFilmic, exposure 1.0, SRGB, PCFSoft shadows from ONE directional sun (shadow map 2048, tight frustum), pixelRatio ≤ 1.5. Use InstancedMesh for chairs, desks, monitors, plants, lamps, mullions. Target ≥ 50 fps on a laptop.

THE BUILDING (real proportions: floor-to-floor 3.6 m, desk 0.75 m, door 2.1 m, person 1.75 m):
- 3 storeys, 26×14 m, light concrete slabs with visible edges, warm oak soffits, slim black mullions, glass curtain wall (MeshPhysicalMaterial: transmission 0.9, roughness 0.05, thickness 0.1, slight blue tint) so life inside is visible. Corner cut-away on the camera side when viewing a floor.
- Roof: big illuminated sign "[KOMPANIYA NOMI]" + logo of five dots (#FE5A35 #7C5CFF #FFD50A #2E8CFE #1FBF95), rooftop plants and solar panels.
- Surroundings: plaza with terrazzo, round trees (layered icosahedron canopies, gentle wind sway), benches, street lamps, a reflecting pool, low hills on the horizon, gradient sky dome with soft clouds (sprites).
- Floor 1 "1-qavat · Mijozlar": reception desk with logo wall, sofa lounge, 4 workstations, plants.
- Floor 2 "2-qavat · AI markazi": 6 workstations, meeting table with 6 chairs, a 4 m wall screen with a live animated chart, coffee bar with machine (steam particles).
- Floor 3 "3-qavat · Boshqaruv": glass server room (6 racks, blinking LED grids, cold blue light), finance desk, Kotib desk with a tray, glass corner office "Boshliq xonasi" (big walnut desk, executive chair, sofa, city view).
- Glass elevator shaft with a cabin (with interior light) that moves smoothly (ease in/out) between floors; sliding doors on each floor; floor indicator above doors. A staircase with railings.
- Lighting: interior warm point/rect-like lights (use few PointLights without shadows + emissive ceiling panels), RoomEnvironment reflections on glass and floors.

THE AGENTS (12):
- Premium stylised humanoids from a rig factory: rounded torso (CapsuleGeometry), head with simple face (eyes as small dark spheres, subtle blink), hair variants, arms/legs with elbow/knee pivots, shoes, outfit colours by department (floor 1 blue/mint, floor 2 violet/coral, floor 3 graphite/gold), a few with glasses or headset.
- Names: floor 1 "Qabulxona", "Tahlilchi", "Tekshiruvchi", "Operator"; floor 2 "Prompt muhandisi", "Montaj nazoratchisi", "Moderator", "Kontent muharriri"; floor 3 "Server muhandisi", "Buxgalter", "Marketolog", "Kotib".
- Procedural animation layers: walk (arm/leg swing synced to speed, foot-planting, head bob), sit + typing, talk gesture, drink coffee, idle breathing, look-at toward conversation partner. Smooth rotation (slerp). Speed 1.2 m/s.
- CSS2D name tag (name + status line) and a floor status ring (green ishlayapti, amber yo'lda, blue uchrashuvda, red xato).
- Navigation: per-floor waypoint graph + Dijkstra; reserve chairs/spots so two agents never occupy one; small separation so they never overlap.
- Daily-life state machine: work (60–70%), coffee, chat with a neighbour (speech bubble Uzbek: "Yangi buyurtma keldi", "Test o'tdi ✓", "Hisobot tayyor", "Mijoz mamnun 👍"), short meetings at the table on floor 2.

THE STORY DIRECTOR (the "wow" loop):
1. Every 8–15 s an agent on floor 1–2 finishes a task: a glowing card appears in hand with a result ("12 ta prompt sinovdan o'tdi", "3 ta shubhali hisob", "Video #5521 tayyor", "Yangi mijoz: kafe", "Reklama 2 400 ko'rish").
2. It walks to the elevator, calls it, waits, rides (visible inside the glass cabin), exits on floor 3, walks to Kotib, hands the card (card arcs into the tray; counter "Kotibda: N ta natija"), returns.
3. Every 5 cards or 40 s: Kotib walks into Boshliq xonasi and shows a large speech bubble summarising the REAL collected cards ("Bugun: 3 ta yangi mijoz, 12 ta prompt tekshirildi, 1 ta xato tuzatildi. 2 ta tasdiq kerak."). Two approval cards appear in the UI.
4. Rare events (every ~2 min): a server rack turns red → "Server muhandisi" runs to it → fixed → green; a team meeting on floor 2 with a whiteboard.

CAMERA & UI (clean, Inter, dark translucent panels with blur, 12 px radius):
- Top bar: "[KOMPANIYA NOMI] HQ", tabs "Bino | 1-qavat | 2-qavat | 3-qavat", toggle "Kun | Tun", button "🎬 Kino rejimi".
- "Bino" = 3/4 exterior with slow auto-orbit until the user interacts; hover highlights a floor. Click a floor → camera flies in (custom easeInOutCubic, 1.6 s), floors above fade out.
- Right panel (collapsible; bottom sheet under 700 px): "Kotib xulosasi", "Tasdiq kutmoqda" (Tasdiqlash / Rad etish — approval shrinks the paper pile on the boss desk), "Jonli tasma", KPI chips (Bugungi natijalar, Faol agentlar, Lift reyslari) with count-up animation.
- Click an agent/tag → camera follows it; info card (rol, holat, hozirgi vazifa, bugun bajardi). "Binoga qaytish".
- Day: warm low sun, long soft shadows, bright sky. Night: deep blue sky with stars, lit windows, emissive screens/signs with bloom (bloom only at night), street lamps glow. Animated 2 s transition between them.
- 🎬 Kino rejimi: 40 s scripted tour for screen recording — drone orbit of the exterior at golden hour → dolly through the entrance → follow an agent with a card → ride the elevator → floor 3 → close-up of Kotib's summary bubble → pull back to the night exterior. Letterbox bars, UI hidden, "9:16" toggle that frames the canvas vertically.
- Loading screen with logo dots and progress; friendly WebGL-unavailable message.

OUTPUT: only the complete HTML in one code block. Then 3 short Uzbek lines: how to open, how to start Kino rejimi, how to record a vertical video.
```

## 2-PROMPT — vizual sifatni kuchaytirish

```
Upgrade the visuals of the same file without breaking anything. Return the full updated HTML.
- Materials: add subtle normal-like variation via procedural bump maps (canvas noise) to concrete, wood and carpet; slightly rough reflective terrazzo; brushed metal for mullions and railings.
- Lighting: soft contact shadows under furniture and people (blurred radial gradient decals), warm bounce feeling with a low-intensity HemisphereLight tuned for day/night, light pools on floors under ceiling lamps.
- Atmosphere: light fog matching sky colour, dust motes in sunbeams on floor 2, rain option toggle "Yomg'ir" at night with wet reflective plaza.
- Characters: better silhouettes (shoulders, neck, hands as small spheres with thumbs), 6 hairstyle variants, subtle cloth colour gradients, natural blink and head turns.
- Keep ≥ 50 fps; reuse materials; no new libraries.
```

## 3-PROMPT — hayotiylik va hikoya

```
Make the office feel more alive. Return the full updated HTML.
- Add day cycle clock (top-left "09:41") speeding 1 min = 1 s; agents arrive in the morning through the entrance, lunch together at 13:00 on the roof terrace, leave at 18:00; lights switch on at dusk.
- Add short conversations of 2–3 bubbles between agents with topic-matched Uzbek lines.
- Add sounds generated with WebAudio (no files): soft keyboard ticks near the camera, elevator ding, coffee machine, gentle ambient pad; "🔊" toggle, off by default.
- Add a live counter widget "Bugun: 128 vazifa · 37 lift reysi · 4 xulosa" driven by the simulation.
```

## 4-PROMPT — Instagram uchun kino kadrlar

```
Polish "Kino rejimi" for Instagram Reels. Return the full updated HTML.
- Three selectable shots: "Dron" (exterior golden hour orbit), "Kuzatuv" (follow one agent's full card journey including elevator), "Final" (Kotib summary close-up then pull-back to night skyline).
- Cinematic camera: depth-of-field look via BokehPass with focus on the subject, gentle handheld shake, smooth speed ramps.
- Caption overlay at the bottom in 9:16 mode (large white text with soft shadow): "Bu ofisda hamma xodim — sun'iy intellekt", then "Ular o'zi ishlaydi, o'zi hisobot beradi", then "[KOMPANIYA NOMI]".
- A "⏺ Yozib olish" button that records the canvas with MediaRecorder (webm, 30 fps, 1080×1920 when 9:16) and downloads the file automatically.
```

## Maslahatlar
- Eng kuchli modelni tanlang (Claude yoki Gemini'ning eng yuqori modeli) — kod sifati shunga bog'liq.
- Javob yarmida uzilsa: "Continue exactly where you stopped, no repetition" deb yozing, keyin qismlarni bitta faylga qo'shing.
- Xato chiqsa — aniq yozing: `fix: agents walk through walls on floor 2` yoki brauzer konsolidagi qizil xatoni nusxalab yuboring.
- Faylni `ofis.html` deb saqlab, ikki marta bosib oching (internet kerak — three.js CDN dan yuklanadi).
