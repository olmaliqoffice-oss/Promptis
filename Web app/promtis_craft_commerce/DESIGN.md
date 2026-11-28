---
name: Promtis Craft & Commerce
colors:
  surface: '#fdf9f2'
  surface-dim: '#dddad3'
  surface-bright: '#fdf9f2'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f3ec'
  surface-container: '#f1ede6'
  surface-container-high: '#ebe8e1'
  surface-container-highest: '#e6e2db'
  on-surface: '#1c1c18'
  on-surface-variant: '#4d4632'
  inverse-surface: '#31302c'
  inverse-on-surface: '#f4f0e9'
  outline: '#7f775f'
  outline-variant: '#d0c6ab'
  surface-tint: '#705d00'
  primary: '#705d00'
  on-primary: '#ffffff'
  primary-container: '#ffd50a'
  on-primary-container: '#705c00'
  inverse-primary: '#eac300'
  secondary: '#635d57'
  on-secondary: '#ffffff'
  secondary-container: '#eae1d8'
  on-secondary-container: '#6a635d'
  tertiary: '#005db6'
  on-tertiary: '#ffffff'
  tertiary-container: '#c6d9ff'
  on-tertiary-container: '#005db5'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffe174'
  primary-fixed-dim: '#eac300'
  on-primary-fixed: '#221b00'
  on-primary-fixed-variant: '#554500'
  secondary-fixed: '#eae1d8'
  secondary-fixed-dim: '#cec5bd'
  on-secondary-fixed: '#1f1b16'
  on-secondary-fixed-variant: '#4b4640'
  tertiary-fixed: '#d6e3ff'
  tertiary-fixed-dim: '#a9c7ff'
  on-tertiary-fixed: '#001b3d'
  on-tertiary-fixed-variant: '#00468b'
  background: '#fdf9f2'
  on-background: '#1c1c18'
  surface-variant: '#e6e2db'
typography:
  title-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 28px
    letterSpacing: -0.01em
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 19px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  section-heading:
    fontFamily: Plus Jakarta Sans
    fontSize: 17px
    fontWeight: '600'
    lineHeight: 22px
    letterSpacing: -0.005em
  body-default:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-medium:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '500'
    lineHeight: 22px
  small:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  small-bold:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '600'
    lineHeight: 18px
  caption:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
  code-preview:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 20px
  code-label:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.02em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 0.75rem
  gutter-sm: 0.5rem
  margin: 1.25rem
  margin-mobile: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.25rem
  space-xl: 1.5rem
---

## Brand & Style

This design system is tailored for shop owners, local creators, and SMM freelancers operating through a Telegram Mini App viewport. The ethos rejects sterile, futuristic AI clichés in favor of a tactile, workshop-rooted local utility. It evokes the feeling of physical stationery, local market craftsmanship, and approachable shopkeeping tools: warm, dependable, legible, and unpretentious.

The aesthetic blends **Tactile / Warm Modernism** with artisanal stationery cues. It replaces cold neon glass and metallic gradients with pressed paper backdrops, warm ink contrast, sunny focal interactions, and functional pastel color coding for task domains. Interfaces should feel lightweight, resilient on low-power mobile viewports, and immediately understandable to non-technical merchants running high-velocity social commerce.

## Colors

The palette is anchored by organic warmth rather than synthetic tech neutrals:

- **Canvas & Surfaces:**
  - Base canvas: `#FBF7F0` (warm unbleached paper).
  - Surface cards & sheets: `#FFFFFF` (clean white sheet), framed with `#ECE6DB` (linen edge border).
- **Typography & Contrasts:**
  - Primary text: `#1F1B16` (warm black ink).
  - Secondary & placeholder text: `#6F675C` (muted earth gray).
  - Subtle borders / dividers: `#ECE6DB`.
- **Primary Interaction:**
  - Sunflower Yellow `#FFD50A` paired strictly with `#1F1B16` ink text for maximum daylight visibility and approachable energy.
- **Section & Category Tints (Icon badges, chips, category filters):**
  - **Video Workflows:** Coral `#FE5A35` foreground over `#FFEDE7` background.
  - **Prompt Templates:** Bright Blue `#2E8CFE` foreground over `#E8F1FF` background.
  - **Assistant & Copilot:** Soft Violet `#7C5CFF` foreground over `#F0ECFF` background.
  - **Success, Credits & Verification:** Mint `#1FBF95` foreground over `#E3F8F1` background.
- **Credit Badge:**
  - Numeric credit indicator styled with a solid `#FFD50A` circular marker alongside `#1F1B16` text.

## Typography

The typography pairs an open, humanist geometric grotesque (Plus Jakarta Sans as the system font proxy for Onest) for warm conversational UI, with a technical monospace (JetBrains Mono) for prompt inspection, generation tokens, and copyable prompt previews.

- **Scale Behavior:** Viewport-optimized for 390px mobile widths inside Telegram webviews. Titles remain restrained (maximum 22px) to prevent awkward wraps on Cyrillic and Uzbek Latin character strings.
- **Reading Rhythm:** Body text is calibrated to 15px with a generous 22px line height, guaranteeing legible instructions in bustling retail and outdoor environments.
- **Prompt Blocks:** JetBrains Mono provides clear character differentiation for prompt variables, parameter markers, and AI instruction tags.

## Layout & Spacing

The layout is built for portrait-first mobile consumption within a fixed 390px-wide shell:

- **Horizontal Canvas Margins:** Strict 20px (`1.25rem`) side padding across screens ensures fingers can tap edge elements without conflicting with Telegram's edge-swipe sheet dismiss gestures.
- **Grid Structure:** Base 8px spatial units (`0.5rem`), with 4px sub-steps for fine alignment inside cards, inputs, and badges.
- **Vertical Hierarchy:**
  - Space between distinct cards/sections: 16px (`space-md`) to 20px (`space-lg`).
  - Interior padding of modules: 16px to 20px.
  - Safe-bottom clearance: Bottom navigation bars and floating primary action buttons must account for mobile virtual home bars with minimum 24px extra bottom clearance.

## Elevation & Depth

This system intentionally eliminates deep, dramatic drop shadows in favor of papercraft layering:

- **Base Layer:** `#FBF7F0` acts as the physical table surface.
- **Card Tier:** Surfaces rest directly on the base canvas using pure `#FFFFFF` fill, a crisp 1px stroke of `#ECE6DB`, and an ultra-subtle grounding shadow: `0 1px 2px rgba(31, 27, 22, 0.06)`.
- **Floating Modals & Drawers:** Used for prompt selector sheets and category pickers. Lifted using `0 8px 24px rgba(31, 27, 22, 0.10)` over an overlay backdrop tint of `rgba(31, 27, 22, 0.40)`.
- **Haptic Press State:** Active button taps drop scale slightly to `0.98` with shadow collapsing to zero, providing physical button feel without skeuomorphic clutter.

## Shapes

The geometry strikes a balance between approachable friendly curves and structured utility:

- **Cards & Banners:** Large 20px corner radius (`rounded-xl` at 1.25rem) giving containers an inviting, handmade sticker/card aesthetic.
- **Interactive Buttons & Inputs:** 
  - Primary & Secondary Action Buttons: 16px corner radius.
  - Text Fields & Textareas: 14px corner radius.
  - Icon Tiles: 40px × 40px square geometry softened with a 12px corner radius.
- **Chips, Badges, & Toggles:** Fully rounded pill radius (`9999px`) for compact filters, category tags, and credit tallies.

## Components

### Buttons
- **Primary CTA:** 52px fixed height, 16px border radius, `#FFD50A` sunflower yellow fill, `#1F1B16` bold text, full-width or inline with `1.25rem` horizontal padding. No border.
- **Secondary Action:** 52px fixed height, 16px border radius, `#FFFFFF` surface fill with an intentional 1px `#1F1B16` solid border and `#1F1B16` text.
- **Tertiary / Ghost Button:** 44px height, transparent background, `#6F675C` text, active background tint `#ECE6DB`.

### Input Fields & Textareas
- Height: 52px for single line inputs; textareas standard minimum 112px.
- Radius: 14px.
- Fill: `#FFFFFF`, border 1px solid `#ECE6DB`. Focused border: 1.5px solid `#1F1B16`.
- Typography: 15px `#1F1B16`, placeholder in `#6F675C`. Inner padding: 16px horizontal.

### Cards & Prompt Containers
- Standard card: `#FFFFFF` fill, 20px corner radius, 1px border `#ECE6DB`, padding 16px to 20px.
- Prompt output card: Contains a sub-block styled with `#FBF7F0` fill, 12px radius, monospace JetBrains Mono preview text, and an inline copy button.

### Category Icon Tiles
- 40px × 40px container with 12px radius, centering a 24px icon.
- Mapped pairs:
  - Video: Coral `#FE5A35` icon inside `#FFEDE7` box.
  - Prompts: Blue `#2E8CFE` icon inside `#E8F1FF` box.
  - AI Assistant: Violet `#7C5CFF` icon inside `#F0ECFF` box.
  - Success/Verifications: Mint `#1FBF95` icon inside `#E3F8F1` box.

### Chips & Credit Indicators
- **Category Chips:** Pill-shaped (`rounded-full`), height 32px, padding 0 12px, font size 13px. Unselected: `#FFFFFF` with 1px `#ECE6DB` border. Selected: `#1F1B16` background with `#FFFFFF` text.
- **Credit Counter Pill:** `#FFFFFF` background, 1px border `#ECE6DB`, 28px height, containing a 7px solid circle in `#FFD50A`, followed by 13px bold `#1F1B16` balance string (e.g., `● 50`).

### Selection Controls (Checkboxes & Radios)
- Checkboxes: 20px × 20px, 6px radius, 1.5px `#6F675C` outline. When checked: `#1F1B16` fill with a white checkmark.
- Radio buttons: 20px circular frame, `#1F1B16` outline with centered 10px `#1F1B16` filled bullet when active.