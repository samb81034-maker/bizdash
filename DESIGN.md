# Design Brief

## Direction

Dark Editorial SaaS — refined, content-focused admin dashboard inspired by Linear and Vercel.

## Tone

Minimalist precision: every visual element serves data presentation. No decoration, high information density, functional clarity above all.

## Differentiation

Sharp sidebar navigation with active state indicators, 5-color chart palette that never competes with content, and cyan/teal primary accent that signals tech-forward focus over corporate blue.

## Color Palette

| Token       | OKLCH                 | Role                          |
| ----------- | --------------------- | ----------------------------- |
| background  | 0.145 0.014 260       | Deep charcoal app base        |
| foreground  | 0.95 0.01 260         | Light grey text               |
| card        | 0.18 0.014 260        | Slightly elevated surface     |
| primary     | 0.75 0.15 190         | Cyan/teal CTAs & active      |
| accent      | 0.72 0.17 70          | Warm amber highlights         |
| destructive | 0.55 0.2 25           | Muted red actions             |
| chart-1     | 0.75 0.15 190         | Cyan (primary dataset)        |
| chart-2     | 0.7 0.17 162          | Blue (secondary)              |
| chart-3     | 0.77 0.19 70          | Warm yellow (tertiary)        |
| chart-4     | 0.63 0.27 304         | Violet (quaternary)           |
| chart-5     | 0.65 0.25 16          | Warm red (quinary)            |

## Typography

- Display: Space Grotesk — geometric, modern, distinctive for headings, sidebar labels, and emphasis text
- Body: DM Sans — clean, precise, optimized for tables, forms, and UI labels
- Scale: hero `text-2xl font-bold tracking-tight`, h2 `text-lg font-bold`, labels `text-sm font-semibold`, body `text-base`

## Elevation & Depth

Thin-line card borders only, no shadows, no decorative lift — all hierarchy through background color shifts and opacity.

## Structural Zones

| Zone    | Background        | Border               | Notes                              |
| ------- | ----------------- | -------------------- | ---------------------------------- |
| Header  | `bg-card`         | `border-b border-border` | Top nav with app title, logout |
| Sidebar | `bg-sidebar`      | `border-r border-sidebar-border` | Dark nav with cyan active state |
| Content | `bg-background`   | —                    | Alternating card sections          |
| Cards   | `bg-card`         | `border border-border` | Data display, metrics, tables |

## Spacing & Rhythm

Spacious section gaps (2rem), compact micro-spacing (0.5rem padding in dense tables), visual rhythm through alternating card backgrounds and subtle separators.

## Component Patterns

- Buttons: `bg-primary text-primary-foreground`, full width on mobile, transition-smooth on hover
- Cards: `bg-card border border-border rounded-md`, no shadow, tight padding (1rem)
- Tables: striped rows with alternating `bg-muted/40`, compact padding (0.75rem), monospace numbers

## Motion

- Entrance: no entrance animations, instant page load clarity
- Hover: `transition-smooth` on all interactive elements, slight opacity shift on buttons
- Decorative: none — functional interface

## Constraints

- No gradients, no decorative elements — 100% functional
- All colors resolved via CSS variables, no arbitrary hex values
- Sidebar always visible on desktop, responsive drawer on mobile
- Dark mode only, no light mode toggle

## Signature Detail

Cyan/teal primary accent on dark charcoal instead of safe blue — a bold signal that this is a modern, tech-forward tool, not corporate software.
