# BSc Physics Portal Design System

## Direction
A focused scientific workspace: deep space navy, precise cyan instrumentation, and restrained violet and amber signals. The reactor sequence remains atmospheric and subordinate to readable learning content.

## Tokens
- Background: `#0B1120`
- Surface: `rgba(30, 41, 59, 0.72)`
- Primary accent: `#06B6D4`
- Interactive blue: `#3B82F6`
- Violet accent: `#8B5CF6`
- Success: `#10B981`
- Warning: `#F59E0B`
- Primary text: `#FFFFFF` at 95%
- Secondary text: `#94A3B8`
- Borders: white at 10-15%
- Spacing unit: 8px
- Content max-width: 1440px
- Sidebar: 280px desktop, mobile drawer below 1024px

## Type
- Display: Space Grotesk, 700-800
- Body: Inter, 400-600
- Data: JetBrains Mono, 400-700
- Hero: responsive 48-72px with `-0.03em` tracking
- Section heading: 24-40px
- Body: 16px / 1.6
- Caption: 11-14px

## Components
- Surfaces use 12-16px radius, a 1px subtle border, and 12-20px blur.
- Primary actions use the cyan-blue-violet gradient and a 12px radius.
- Topic items use a 3px accent rail for active state and a low-contrast fill on hover.
- Resource and module cards lift 6-8px on hover and expose an accent line.
- Every icon-only control has an accessible label or title.

## Motion
- Entrance: 300-600ms ease-out, staggered by content group.
- Hover: 200-300ms cubic-bezier(0.4, 0, 0.2, 1).
- Reduced-motion users receive no transform or continuous animation.
- The reactor canvas uses requestAnimationFrame with interpolated scroll targets.

## Responsive Rules
- Desktop: full topic rail and three-column module grid.
- Tablet: two-column content grid and compact navigation.
- Mobile: one-column content, 44px minimum touch targets, drawer navigation.

## Accessibility
Use semantic headings, visible focus rings, 4.5:1 minimum text contrast, keyboard-operable controls, descriptive button labels, and `prefers-reduced-motion` fallbacks.
