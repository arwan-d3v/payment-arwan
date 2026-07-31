---
name: Precision Enterprise
colors:
  surface: '#f5faf8'
  surface-dim: '#d6dbd9'
  surface-bright: '#f5faf8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f5f2'
  surface-container: '#eaefed'
  surface-container-high: '#e4e9e7'
  surface-container-highest: '#dee4e1'
  on-surface: '#171d1c'
  on-surface-variant: '#3d4947'
  inverse-surface: '#2c3130'
  inverse-on-surface: '#edf2f0'
  outline: '#6d7a77'
  outline-variant: '#bcc9c6'
  surface-tint: '#006a61'
  primary: '#00685f'
  on-primary: '#ffffff'
  primary-container: '#008378'
  on-primary-container: '#f4fffc'
  inverse-primary: '#6bd8cb'
  secondary: '#515f74'
  on-secondary: '#ffffff'
  secondary-container: '#d5e3fd'
  on-secondary-container: '#57657b'
  tertiary: '#515c71'
  on-tertiary: '#ffffff'
  tertiary-container: '#6a758a'
  on-tertiary-container: '#fefcff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#89f5e7'
  primary-fixed-dim: '#6bd8cb'
  on-primary-fixed: '#00201d'
  on-primary-fixed-variant: '#005049'
  secondary-fixed: '#d5e3fd'
  secondary-fixed-dim: '#b9c7e0'
  on-secondary-fixed: '#0d1c2f'
  on-secondary-fixed-variant: '#3a485c'
  tertiary-fixed: '#d8e3fb'
  tertiary-fixed-dim: '#bcc7de'
  on-tertiary-fixed: '#111c2d'
  on-tertiary-fixed-variant: '#3c475a'
  background: '#f5faf8'
  on-background: '#171d1c'
  surface-variant: '#dee4e1'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Inter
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
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  gutter: 24px
  margin: 32px
---

## Brand & Style
The design system focuses on high-velocity efficiency and industrial-grade reliability for modern POS and business management. The brand personality is authoritative yet accessible, designed to reduce cognitive load in fast-paced retail and enterprise environments.

The visual style is **Corporate Modern** with a focus on functional clarity. It utilizes a structured layout, purposeful whitespace, and a sophisticated professional palette to ensure that data remains the hero. The interface avoids unnecessary decorative elements, opting instead for a refined flat aesthetic where hierarchy is established through precise typography and subtle depth.

## Colors
This design system employs a professional palette rooted in Teal and Slate to signal stability and technological precision.

- **Primary (Teal):** Used for primary actions, success states, and brand recognition.
- **Secondary (Slate Gray):** Used for primary navigation, headings, and structural elements.
- **Accent (Orange):** Reserved strictly for highlighting critical KPIs, warnings, or urgent status changes to ensure immediate visual scanning.
- **Neutral Scale:** A range of grays from `#F8FAFC` for backgrounds to `#64748B` for secondary text ensures a clean, breathable interface.

## Typography
The system uses **Inter** as its primary typeface to ensure maximum legibility across dense data environments. For technical values, prices, and SKU codes, **JetBrains Mono** is introduced to provide a clear distinction between prose and tabular data.

- **Headlines:** Use Slate Gray (#334155) with tight tracking for a modern, grounded feel.
- **Body:** Standardized on 16px for desktop and 14px for secondary information to maintain high information density without sacrificing clarity.
- **Labels:** Monospaced fonts for numerical data allow for easier vertical scanning in tables and receipts.

## Layout & Spacing
The layout follows a **Fluid Grid** philosophy optimized for large-format POS displays and desktop management consoles. 

- **Grid:** A 12-column grid system with 24px gutters.
- **Breakpoints:** Mobile (under 768px), Tablet (768px - 1024px), Desktop (1024px+).
- **Rhythm:** Spacing is strictly based on a 4px baseline. Components like data tables and KPI grids use 'Compact' (8px) or 'Default' (16px) internal padding to balance density with tap-target accessibility.
- **Reflow:** On mobile, sidebars collapse into a bottom navigation bar or a hamburger menu to maximize vertical space for item lists.

## Elevation & Depth
This design system utilizes **Tonal Layers** and **Ambient Shadows** to create a structured hierarchy.

- **Surface Levels:** The primary background is light gray (#F8FAFC). Content cards and containers are pure white (#FFFFFF) to pop forward.
- **Shadows:** Use extremely soft, low-opacity shadows (Blur: 12px, Y: 4px, Color: #334155 at 8% opacity). Shadows should only be applied to interactive cards and modals, never to static layout sections.
- **Borders:** Secondary containers use a 1px solid border (#E2E8F0) instead of shadows to maintain a clean, professional "flat" look while separating data zones.

## Shapes
The shape language is balanced and modern, utilizing **Rounded** corners to soften the professional aesthetic and make the UI feel approachable.

- **Standard Elements:** Buttons, Input fields, and small chips use an 8px (0.5rem) radius.
- **Large Containers:** KPI Cards and Data Tables use a 16px (1rem) radius.
- **Interaction states:** Focus states should use a 2px offset ring in the primary Teal color.

## Components
- **Buttons:** Primary buttons are solid Teal (#0D9488) with white text. Secondary buttons use a Slate Gray outline. Large "Checkout" or "Pay" buttons should be significantly taller (min 56px) for ease of use in retail environments.
- **KPI Cards:** Feature a top-aligned Label (JetBrains Mono), a large bold value (Inter), and a bottom-aligned trend indicator (Green for up, Red for down).
- **Data Tables:** Feature sticky headers, zebra-striping (using #F8FAFC), and Status Indicators. Status Indicators are small, rounded-pill chips with low-opacity background tints (e.g., "Paid" is Teal at 10% opacity with solid Teal text).
- **Searchable Grids:** Used for product selection. Each item card includes a clear image, price in the top-right corner (monospaced), and a prominent "+" action button.
- **Input Fields:** Use a Slate Gray border that thickens and changes to Teal on focus. Labels are always persistent above the field.
- **Lists:** POS transaction lists use a "Condensed" style with 8px vertical padding to ensure many items can be viewed without scrolling.