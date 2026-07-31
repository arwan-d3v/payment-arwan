---
name: Lumina Precision
colors:
  surface: '#051424'
  surface-dim: '#051424'
  surface-bright: '#2c3a4c'
  surface-container-lowest: '#010f1f'
  surface-container-low: '#0d1c2d'
  surface-container: '#122131'
  surface-container-high: '#1c2b3c'
  surface-container-highest: '#273647'
  on-surface: '#d4e4fa'
  on-surface-variant: '#bacac5'
  inverse-surface: '#d4e4fa'
  inverse-on-surface: '#233143'
  outline: '#859490'
  outline-variant: '#3c4a46'
  surface-tint: '#3cddc7'
  primary: '#57f1db'
  on-primary: '#003731'
  primary-container: '#2dd4bf'
  on-primary-container: '#00574d'
  inverse-primary: '#006b5f'
  secondary: '#6bd8cb'
  on-secondary: '#003732'
  secondary-container: '#29a195'
  on-secondary-container: '#00302b'
  tertiary: '#d3daef'
  on-tertiary: '#293040'
  tertiary-container: '#b7bed2'
  on-tertiary-container: '#464d5e'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#62fae3'
  primary-fixed-dim: '#3cddc7'
  on-primary-fixed: '#00201c'
  on-primary-fixed-variant: '#005047'
  secondary-fixed: '#89f5e7'
  secondary-fixed-dim: '#6bd8cb'
  on-secondary-fixed: '#00201d'
  on-secondary-fixed-variant: '#005049'
  tertiary-fixed: '#dce2f7'
  tertiary-fixed-dim: '#c0c6db'
  on-tertiary-fixed: '#141b2b'
  on-tertiary-fixed-variant: '#404758'
  background: '#051424'
  on-background: '#d4e4fa'
  surface-variant: '#1E293B'
typography:
  headline-xl:
    fontFamily: IBM Plex Sans
    fontSize: 40px
    fontWeight: '600'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: IBM Plex Sans
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: IBM Plex Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
  container-max: 1440px
---

## Brand & Style
The design system evolves into a high-performance dark environment tailored for deep work and analytical precision. The aesthetic is **Corporate Modern** with a lean toward **Minimalism**, emphasizing clarity and technical rigor. By shifting to a dark orientation, the UI reduces eye strain during long sessions while highlighting critical data through luminous accents. 

The target audience consists of data scientists, financial analysts, and enterprise operators who require a focused, distraction-free interface. The emotional response is one of stability, technical authority, and "quiet power."

## Colors
The palette is anchored in deep slates and dark teals to establish a sophisticated, high-contrast workspace. 

- **Primary Teal (#2DD4BF):** Reserved for primary actions and critical status indicators. Its luminosity is tuned for maximum vibrance against dark backgrounds.
- **Surface Strategy:** We utilize a tiered slate system. The base background is nearly black, while interactive surfaces use nested layers of deep blue-grey to provide structural depth without relying on heavy borders.
- **Contrast & Legibility:** Text uses a tiered white system. High-emphasis text utilizes the `inverse-surface` value for maximum "pop," while supporting metadata uses `on-surface-variant` to maintain hierarchy.

## Typography
The typography system prioritizes technical legibility. **IBM Plex Sans** provides an industrial, structured feel for headers, while **Inter** ensures effortless reading for dense data sets. The inclusion of **Geist** for labels introduces a precise, developer-centric aesthetic for small-scale UI elements and metadata.

Large headings should be set with tighter tracking to maintain a compact, "engineered" look. Use `label-sm` in all-caps for categories or section headers to increase the professional, systematic tone.

## Layout & Spacing
This design system utilizes a **12-column fluid grid** for desktop and a **4-column grid** for mobile. The spacing rhythm is strictly based on a 4px baseline to maintain mathematical consistency.

- **Desktop:** 24px gutters with 48px outer margins. Content is contained within a 1440px max-width to prevent line lengths from becoming illegible on ultra-wide monitors.
- **Mobile:** 16px gutters and margins. Vertical stacking is preferred, with cards spanning the full width of the grid.
- **Alignment:** All components must align to the 4px grid. Padding should prioritize internal balance (e.g., 12px/16px) over extreme whitespace to reflect the system's "efficiency-first" philosophy.

## Elevation & Depth
In this dark mode environment, depth is communicated through **Tonal Layering** rather than traditional shadows. 

1. **Level 0 (Base):** `#020617` - used for the main application backdrop.
2. **Level 1 (Card/Surface):** `#0F172A` - the primary container color. 
3. **Level 2 (Active/Hover):** `#1E293B` - used for elevated elements like modals or tooltips.

Instead of heavy shadows, use **Low-contrast outlines** (`1px solid rgba(255, 255, 255, 0.1)`) to define boundaries. If a shadow is necessary for a floating modal, use a large, 20% opacity black blur to create a subtle "void" effect rather than a traditional drop shadow.

## Shapes
The shape language is **Soft** and disciplined. A `0.25rem` (4px) corner radius is the standard for all functional elements (buttons, inputs, checkboxes). This maintains a technical, sharp-edged feel while avoiding the harshness of a true zero-radius corner. 

Larger containers like cards may scale up to `0.5rem` (rounded-lg) to provide a clearer visual distinction between structural layout and interactive components.

## Components
- **Buttons:** Primary buttons use the Teal accent with black text for maximum contrast. Secondary buttons are "Ghost" style with an `on-surface-variant` border and white text.
- **Input Fields:** Backgrounds should be a shade darker than the surface they sit on to create an "inset" feel. Borders use a subtle 10% white stroke, becoming Teal on focus.
- **Chips:** Small, low-profile indicators with a subtle `surface-variant` background. Label font (Geist) should be used here at `label-sm`.
- **Cards:** No shadows. Define cards using the `surface` color against the `background` color, separated by a 1px `on-surface-variant` (low opacity) stroke.
- **Data Tables:** Use alternating row stripes with a 2% opacity white difference to guide the eye without adding visual clutter. Header rows use a `surface-variant` background for clear anchoring.