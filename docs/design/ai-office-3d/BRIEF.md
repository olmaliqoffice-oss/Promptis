# Build brief — Promtis HQ: realistic animated 3D AI office, 3 directions

Goal: one web page where the founder watches 6 AI agents living in a believable 3D office, in 3 selectable visual directions. The founder rejected toy/pixel/blocky looks twice — realism, lighting and motion quality matter most.

## Inputs
- Assets (all CC0): `assets/` next to this file — read `assets/manifest.json` and `assets/README.md` first. Characters: `characters/man_casual.glb`, `woman_casual.glb` (shared rig: Idle, Sitting, Standing, Walk, Run, Clapping, Wave…), `animated_human.glb` (Idle, Walk, Working = typing), `business_man.glb`, `animated_woman.glb`. Props (Poly Haven glTF, 1k), HDRIs (`hdri/*day*`, `*night*`).
- Output: `site/index.html` + `site/assets/...` (copy ONLY the files the page uses). The page is published as a static artifact: it may load scripts ONLY from `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` and `https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/...` (GLTFLoader, RGBELoader, OrbitControls, SkeletonUtils, EffectComposer/RenderPass/ShaderPass/CopyShader/LuminosityHighPassShader/UnrealBloomPass, OutlineEffect). Models/textures/HDRIs load by RELATIVE path from its own files. No other network. All UI text in Uzbek (Latin).

## Scene (one scene, real-world metres)
- Open-plan office ~22×14 m, wooden or polished-concrete floor, partial walls (cut-away so the camera sees inside), a wall of tall windows; ceiling lamps.
- 6 department workstations in two rows along aisles, each: desk, office chair, laptop or screen (screen material emissive with a coloured UI-like gradient in the department colour), desk lamp, a plant or stationery: "Moderatsiya" #2E8CFE (Nazoratchi), "Yordam" #1FBF95 (Operator), "Kontent" #FE5A35 (Muharrir), "Marketing" #7C5CFF (Marketolog), "Moliya" #FFD50A (Tahlilchi), "Texnik" #5B6270 (Muhandis). A thin coloured floor rug or desk divider per department.
- Founder's desk "Sizning stolingiz" centre-front, larger, with a stack of paper cards (count = pending approvals).
- "Kofe burchagi": coffee cart + kettle/tea set + mugs. "Dam olish zonasi": sofa + coffee table + plants. Shelves, chalkboard ("Bugungi reja").

## Agents & motion logic (the core)
- 6 agents: use man_casual / woman_casual (Sitting, Walk, Idle, Clapping, Wave) for the ones who sit; use animated_human "Working" for typing at a standing/sitting pose where it looks right (test both, pick the most natural). Clone skinned meshes with `THREE.SkeletonUtils.clone`. Each agent gets a department accent (tint one material slot or add a small coloured lanyard/badge mesh) plus a floating HTML name tag (name + status) and a soft coloured status ring on the floor.
- **Navigation**: a waypoint graph on the aisles (nodes at aisle intersections, desk "seat" nodes, coffee, sofa seats, founder desk front, colleague-visit spots). Shortest path (Dijkstra/A*) so agents never walk through furniture. Speed ≈1.3 m/s with Walk clip timeScale matched to speed (no foot sliding); smooth yaw turning (slerp); slow down near the target.
- **Animation**: one AnimationMixer per agent, crossFade 0.3–0.4 s between Idle / Walk / Sitting(+typing feel) / Clapping or Wave (used as "talking/gesturing").
- **Daily-life state machine** per agent (seeded random, staggered):
  - `work` at own seat 12–25 s (Sitting, subtle head/hand motion; screen flickers);
  - `coffee` (25%): walk to coffee spot, Idle 6–8 s with a mug mesh attached to the right hand bone (find bone by name containing "Hand" and "R"), walk back;
  - `chat` (20%): walk to a colleague's desk, both play Wave/Clapping alternately 4–6 s;
  - `rest` (10%): sit on the sofa (Sitting) 8–10 s;
  - `deliver` (25%): stand up with a paper-card mesh attached to the hand, walk to the founder's desk, place it (card joins the stack, approvals += 1, add an event to the feed), walk back;
  - Muhandis occasionally `fix`: red status ring + "Xato tuzatyapti" for 6 s, then green.
  Statuses (Uzbek): "Ishlayapti", "Kofe ichyapti", "Suhbatlashyapti", "Dam olyapti", "Tasdiqqa olib bormoqda", "Xato tuzatyapti", "Yo'lda".
- Founder interaction: right-side compact panel "Tasdiq kutmoqda (N)" with cards + buttons "Tasdiqlash"/"Rad etish" (removes a card from the desk stack), KPI chips ("Bugun: … so'm", "Marja: 68%"), and a "Jonli tasma" with the last 6 events. Click an agent (raycast or its tag) → camera smoothly flies to frame it (lerp OrbitControls target + position) and a small card shows its status, current task and today's count; "Umumiy ko'rinish" button flies back.

## 3 directions (tabs at the top: "A · Kunduzgi fotoreal", "B · Tungi kinematografik", "C · Premium animatsion") — same scene & simulation, different look; switching must not reset the agents
- **A Kunduzgi fotoreal**: day HDRI as environment (PMREM), soft sky background colour, `renderer.toneMapping = ACESFilmicToneMapping`, `outputEncoding = sRGBEncoding`, `physicallyCorrectLights = true`, a warm directional sun through the windows with PCFSoft shadows (2048 map, tuned bias), contact-shadow feel under furniture; natural colours.
- **B Tungi kinematografik**: night HDRI at low intensity, dark background with city-light colour, emissive screens and desk lamps (≤4 PointLights with shadows off, use emissive + bloom), `UnrealBloomPass` (subtle), slight vignette, a slow cinematic camera drift when the user is idle 10 s (orbit + dolly), warm/cool contrast.
- **C Premium animatsion**: same geometry but stylised like an animated feature: materials swapped to `MeshToonMaterial` with a 3-step gradient map keeping base colours but more saturated, soft outlines via `OutlineEffect`, brighter pastel lighting, slightly wider FOV / lower camera.
- Default tab A. Hash routing `#a`, `#b`, `#c`.

## Quality & performance
- pixelRatio ≤ 1.5; target 50+ fps on a laptop; ≤ 6 characters; texture 1k; dispose nothing when switching looks (just change settings/materials, keep originals to restore).
- Loading screen with progress ("Ofis yuklanmoqda… 63%"). If WebGL fails, show a clear Uzbek message.
- Works at 1440×900 and on a phone (390 px): panel collapses under the canvas; tags stay readable.
- Small footer line: "3D resurslar: Quaternius, Poly Haven (CC0)".

## Verify before reporting (required)
Serve `site/` with any static server you start on a spare port (e.g. `npx http-server -p 5299` or a 10-line node server), then screenshot each direction with headless Chrome: `"C:/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --use-angle=swiftshader --enable-unsafe-swiftshader --window-size=1440,900 --virtual-time-budget=20000 --screenshot=<scratch>/a.png "http://localhost:5299/#a"` (same for #b, #c). Read each PNG; fix anything that looks broken (black screen, giant/tiny models, agents inside furniture, floating, missing textures, unreadable tags) — at most 3 fix rounds. Capture JS errors by adding `window.onerror` that writes into a hidden `<pre id="err">` and checking it with `--dump-dom`. Stop the server afterwards.
Report ≤150 words: what works, screenshot paths, known limits, total size of `site/`.
