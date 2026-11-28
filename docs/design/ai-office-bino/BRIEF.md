# Build brief v2 — Promtis HQ as a 3-storey animated office building

The founder loved v1 (`site/`, live at https://olmaliqoffice-oss.github.io/Promptis/design/ai-office-3d/). Now turn it into ONE beautiful 3-storey office building. Start from a copy of `site/` into `site2/` and evolve the code (reuse loaders, characters, nav graph + Dijkstra, IK, state machines, panel). Same tech constraints as `BRIEF.md` (read it): three r128 + jsdelivr examples/js only, relative assets, Uzbek UI, CC0 assets from `assets/`.

## The building
- A modern office building (glass curtain wall + light concrete slabs + wooden accents), ~22×14 m footprint, 3 floors (floor-to-floor 3.6 m), flat roof with a big "PROMTIS" sign and the logo (stem + 5 coloured dots: #FE5A35 #7C5CFF #FFD50A #2E8CFE #1FBF95), entrance with canopy, a small plaza with trees/benches/street lamps around it, sky.
- **Exterior view "Bino"** (default): the whole building at a 3/4 angle; facade glass semi-transparent so the life inside is visible; the front facade is cut away / fades when you hover or click a floor; floor labels on the side ("1-qavat · Foydalanuvchilar", "2-qavat · AI markazi", "3-qavat · Boshqaruv"). Click a floor → camera flies into that floor (upper floors hidden or faded so the floor is fully visible). Tabs: "Bino | 1-qavat | 2-qavat | 3-qavat" + look toggle "Kun | Tun" (keep A day and B night looks from v1; drop C).
- Vertical circulation: an **elevator** shaft with a glass cabin that really moves between floors (and a staircase visual). Agents waiting → cabin arrives → doors → ride → exit. Agents also visible inside the moving cabin.

## Floors and agents (each agent: name tag + status ring + department accent colour)
**1-qavat · Foydalanuvchilar bo'limi** (blue/mint palette): "Tahlilchi" (user analytics; wall screen with a funnel chart), "Tekshiruvchi" (fraud/verification; screen with flagged accounts), "Operator" (support; headset), "Qabulxona" (welcomes new users at a front reception desk). Waiting area with sofa.
**2-qavat · AI markazi** (violet/coral palette): "Prompt muhandisi" (tests prompts), "Montaj nazoratchisi" (checks rendered videos on a big screen wall), "Moderator" (reviews comments/results), "Kontent muharriri" (templates, seasonal packs). A meeting table where they sometimes gather.
**3-qavat · Boshqaruv** (graphite/gold palette):
- "Server xonasi": glass room with 4–6 server racks (procedural boxes with blinking LED grids, emissive), agent "Server muhandisi";
- "API kalitlar" desk: agent "Kalit qo'riqchisi" (a small safe/vault prop);
- "Buxgalter" (reports; printer/paper stack), "Marketolog", "Xodimlar bo'limi" (HR);
- **"Kotib"** at a reception desk directly in front of the **"Boshliq xonasi"** (glass-walled corner office with a big desk, sofa, city view; the founder is NOT an agent — the room has an empty executive chair or a subtle founder avatar).
Use the available rigs (man/woman casual for sitters, others for standers) — ~14 agents total; if fps suffers, drop to 12 and say so.

## Core logic (the story the founder must SEE)
1. Agents on floors 1–2 do their daily-life loop from v1 (work, coffee, chat, rest) and periodically produce a **result** ("natija": e.g. "Shubhali 3 ta hisob", "12 ta prompt sinovdan o'tdi", "Video #5521 tekshirildi").
2. To deliver: stand up with a paper card → walk to the elevator → ride to floor 3 → walk to the Kotib → hand over (card joins the Kotib's tray, counter "Kotibda: N ta natija") → ride back down.
3. Floor-3 agents deliver to the Kotib by walking directly.
4. The **Kotib** periodically (every ~5 results or 40 s) gathers the tray, knocks/enters the Boshliq xonasi, stands by the desk and shows a speech bubble with a SHORT plain summary built from the real collected results, e.g. "Bugun: 1,2 mln so'm tushum. 3 ta tasdiq kerak. 1 ta xato tuzatildi. 2 ta shubhali hisob bloklandi." Then returns.
5. Founder panel (right side, collapsible on phones): "Kotib xulosasi" (latest summaries, newest first, 2–3 lines each), "Tasdiq kutmoqda (N)" with Tasdiqlash / Rad etish (approving removes a card from the boss desk stack), "Jonli tasma", KPI chips. Click any agent (or its tag) → camera flies to it on its floor and shows a card (role, status, current task, today count). "Binoga qaytish" button.

## Quality
- Must look like a real, warm, premium building (good proportions, PBR materials from Poly Haven where possible, ACES tone mapping, soft shadows in day, emissive windows at night with bloom). No toy look.
- Performance: pixelRatio ≤ 1.5, shadows only from the sun, hide non-visible floors' detail when inside a floor; target smooth on a laptop.
- Phone (390 px): canvas on top, panel below, tags not overlapping (shorten to names only below 600 px).
- Loading screen with progress; WebGL fallback message.

## Verify (required, max 3 fix rounds)
Serve `site2/` on a spare port, headless Chrome swiftshader screenshots at 1440×900 of: exterior day, exterior night, each floor, the Kotib summary moment (add `?dbg=summary` to trigger it), an agent in the elevator, and a 390×844 phone shot. Read every PNG and fix broken things (scale, z-fighting, agents in walls, invisible floors, unreadable text). Capture JS errors via `window.onerror` → hidden `<pre id="err">` and `--dump-dom`. Stop the server after.
Report ≤150 words with screenshot paths and `site2/` size.
