# Branding and Design Systems Architecture

This directory defines the central design system tokens, typography scales, iconography guidelines, tone of voice, and accessibility standards for the Padhaku Ecosystem.

---

## 1. Overview
The branding configuration layer manages visual and communication rules for all products in the ecosystem. Keeping design tokens decoupled from codebases allows us to change visual systems or white-label platforms for specific educational institutions without rebuilding frontends.

## 2. Folder Purpose
The purpose of this folder is to host the styling tokens and design rules. It acts as the single source of truth for:
*   **Color Systems**: Core HSL and Hex palettes for UI, alerts, and content formatting.
*   **Typography Mappings**: Font families, sizing scales, weight variations, and line heights.
*   **Creative Assets**: Iconography rules, illustration guidelines, and brand logo asset locations.
*   **Brand Communication**: Voice, tone, and readability guidelines for AI tutor responses.
*   **Accessibility**: WCAG compliance targets and contrast boundaries.

## 3. Design Philosophy
*   **Rich Aesthetics**: Avoid generic browser colors. We enforce curated, high-end palettes (e.g., deep slate backgrounds, glassmorphism overlays, vibrant interactive accents, and smooth gradient definitions).
*   **Dynamic Design**: Mappings include transition speeds, micro-animation parameters, and hover states.
*   **Universal Accessibility**: Every color pair (background vs foreground) must satisfy WCAG 2.1 AA (4.5:1 ratio) or AAA (7.0:1 ratio) standard constraints.
*   **White-Label Readiness**: Structure branding profiles so that a specific school or university can override logo paths, primary colors, and brand names while retaining the structural layouts.

## 4. File Descriptions
*   [branding.yaml](file:///a:/GitHub/Padhaku-Core/config/branding/branding.yaml): Declarative tokens for Padhaku Portal and Padhaku Juniors. Includes color scales, font links, and illustration descriptions.

## 5. Examples
Here is how branding variables are declared and mapped to CSS Custom Properties (Variables) on the clients:
```yaml
padhaku-portal:
  colors:
    primary:
      hex: "#4F46E5"
      hsl: "hsl(243, 75%, 59%)"
      semantic: "brand-interactive"
```
These translate directly to frontend assets:
```css
:root {
  --color-brand-interactive: hsl(243, 75%, 59%);
}
```

## 6. Future Growth
To implement custom branding for a white-labeled instance:
1.  Add a new configuration block in `branding.yaml` under the platform ID (e.g., `vtu-portal`).
2.  Override logo paths and primary/secondary colors to match the university's official assets.
3.  Deploy. The platform will dynamically inject these variables on launch.

## 7. Best Practices
1.  **Color Mappings**: Always define both Hex and HSL formats. HSL allows developers to dynamically modify opacity values (e.g., `hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.1)`).
2.  **Typography**: Use fluid typography scales (rem units) rather than fixed pixel dimensions to preserve accessibility magnification.
3.  **Illustration Assets**: Specify high-contrast vector (SVG) formats rather than raster (PNG/JPEG) to ensure responsiveness and high resolution on high-DPI displays.
