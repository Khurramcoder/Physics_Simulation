Create a vanilla HTML, CSS, and JavaScript single-page website featuring a high-performance scroll-driven background image sequence. The background is powered by 240 PNG image frames (located at `assets/image_sequence/reactor-frame-001.png` to `reactor-frame-240.png`) that play smoothly as the user scrolls down the page, showing a cinematic nuclear reactor assembling itself.

### 1. Aesthetic & Design System
- Theme: High-fidelity industrial engineering, cinematic nuclear visualization, and technical elegance.
- Color Palette: Deep obsidian/navy background (`#0a0e17`) matching the video frames, reactor core cyan/blue (`#00d4ff`) for accents, steel gray (`#8a9ba8`) for secondary text, and subtle safety orange (`#ff6b00`) for highlights.
- UI Cards: Dark glassmorphism (`rgba(10, 14, 23, 0.65)` with `backdrop-filter: blur(12px)` and a subtle `1px solid rgba(0, 212, 255, 0.15)` border).
- Typography: Google Fonts `Inter` for body/headings and `JetBrains Mono` (or `Space Mono`) for tech specs, coordinates, and section tags.
- Texture: Overlay a subtle 60px x 60px technical blueprint grid pattern (`.grid-overlay`) over the background.

### 2. CRITICAL LAYOUT RULE: Center Reactor Protection Zone
- The 3D mechanical reactor assembly operates in the exact center of the screen.
- ALL UI cards and section text MUST be strictly docked to the outer left margin (width: 340px) and outer right margin (width: 340px) using a flex layout (`.side-split-layout`) with a large center gap (`.center-gap`).
- The middle 60%+ of the viewport MUST remain 100% open and clear of any UI cards, text, or elements throughout the entire scroll experience so the reactor assembly animation is never obscured.

### 3. Preloader & Canvas Engine (app.js)
- Preloader: Display an elegant, technical preloader screen (`#loader`) with text ("INITIALIZING CORE SEQUENCE 0%") and a glowing blue progress bar line.
- Immediate Render: Render Frame 0 (`reactor-frame-001.png`) immediately on a fixed full-bleed `<canvas id="bg-canvas">` so the page never flashes blank while remaining frames load asynchronously in the background.
- Aspect-Ratio Cover Scaling: Implement `object-fit: cover` scaling math inside 2D Canvas `drawImage` so frames cover 100vw and 100vh without distortion or letterboxing on high-DPI screens.
- 60fps LERP Scroll Engine: Calculate scroll fraction (`window.scrollY / maxScroll`), map to target frame index (0 to 239), and use linear interpolation (`currentFrame += (targetFrame - currentFrame) * 0.15`) inside a `requestAnimationFrame` loop for silky smooth frame scrubbing.

### 4. Page Structure & Minimal UI (index.html)
- Top Progress Line: A 2px core-blue line at the very top (`.scroll-progress-bar`) expanding from 0% to 100% as the user scrolls.
- Header Navbar: Fixed minimalist bar with logo `PROJECT: CRITICALITY` on the left and active navigation links (`OVERVIEW`, `CORE`, `COOLANT`, `CONTAINMENT`) on the right. No audio buttons or timeline scrubbers.
- Content Sections:
  1. Section #hero (Overview): Title "PRESSURIZED WATER REACTOR" and subtitle "CINEMATIC ASSEMBLY SEQUENCE" docked in the upper-left corner. Bottom-left scroll cue ("SCROLL TO INITIATE ASSEMBLY").
  2. Section #core (Reactor Core): Left column block (`01 // REACTOR CORE` - `FUEL ASSEMBLIES: 157`), right column block (`CONTROL RODS: BORON CARBIDE`). Center is 100% empty.
  3. Section #coolant (Primary Systems): Left column block (`02 // PRIMARY COOLANT` - `STEAM GENERATORS`), right column block (`PRESSURIZER & PUMPS`). Center is 100% empty.
  4. Section #containment (Power Generation): Left column stacked stats (`03 // CONTAINMENT` - `DOME THICKNESS: 1.2M`), right column stacked stats (`TURBINE OUTPUT: 1200 MW`, `STATUS: CRITICALITY ACHIEVED`). Center is 100% empty.
- Minimal Footer: Simple line footer at bottom with project branding and technical disclaimer.
