# Product

<!-- impeccable:product-schema 1 -->

## Platform

Web portfolio built with Next.js App Router, React 19, TypeScript, Tailwind CSS 4, Framer Motion, Three.js, React Three Fiber, and React Three Rapier.

## Users

Primary visitors are recruiters and teams evaluating Sikunya Phommavanh (ALIC) for internship and junior Backend Developer opportunities. Secondary visitors include developers, collaborators, and general portfolio visitors.

## Product Purpose

Present ALIC's verified technical skills, education, projects, achievement, personality, and interests in an accessible English and Lao portfolio. Visitors should be able to understand his background and contact him about opportunities.

## Positioning and Visual Direction

This is an individual student and developer portfolio centered on backend development, web systems, and connected-device projects. The approved `design-reference/ALIC-Preview-V5.1.html` is the visual and interaction reference.

The V5.1 experience includes a cinematic introduction with an aurora, flowing wave lines, particles, an animated ALIC mark, and an option to skip into the portfolio. The portfolio uses the dark teal identity, solid ALIC and outlined BACKEND Hero typography, storytelling sections, six project cards, achievement content, interactive kitten mascots, and bilingual navigation.

## Current Architecture

- The Next.js App Router provides the portfolio, `/experience`, metadata, structured data, sitemap, and robots routes.
- `PortfolioShell` coordinates the intro-to-Hero transition and mounts the reusable portfolio sections.
- Language context supplies English and Lao copy. The navigation, Hero, sections, project cards, modals, and experience content follow the selected language.
- Typed project content is stored in `app/data/projects.ts`; reusable project cards and the accessible project-details modal render the six entries.
- `Hero` dynamically loads the shared `LanyardElasticScene` after the visitor enters the Hero on supported desktop devices. The scene uses React Three Fiber and Rapier for card and strap dragging, elastic extension, swinging, and rotation. Its fallback is a static credential with an accessible flip control.
- The static credential remains active for reduced-motion preferences, small screens, low-power devices, unavailable WebGL, runtime disablement, and scene failures. The Hero can also be disabled with `NEXT_PUBLIC_ALIC_HERO_3D_ENABLED`, the `hero3d=off` query parameter, or the `alic:hero3d` local-storage flag.
- `/lab/lanyard` reuses the production lanyard scene and provides development-only physics controls. It calls `notFound()` outside development, is not part of navigation, and is excluded from the sitemap.
- Shared `StoryCat` renders the five original kitten mascots and their common reaction artwork.

## Verified Content

- Education includes Computer Science study at Soutsaka Institute of Technology and English-language study at Sirimoungkhoun College.
- Projects are Bluetooth RC Car, RFID Door Lock, Smart Compost, Face Recognition Attendance System, Face Detection & Hand Gesture Control, and Restaurant Web Application. The Face Recognition Attendance System is marked in development. Illustrative covers are labeled as such and are not presented as project screenshots.
- The achievement is Third Place in the Micro:bit Environmental Innovation Competition at ISF 2026.
- The `/experience` route preserves the supplied education details and marks internship information as awaiting confirmation.
- The portfolio includes the supplied portrait, exact credential artwork, award photograph, five kitten assets, and the shared reaction image.

## Product Principles and Constraints

- Keep personal, education, project, and achievement claims grounded in supplied and approved information. Do not invent employment details, project evidence, or external links.
- Preserve English and Lao switching, keyboard access, visible focus, touch-friendly controls, responsive layouts, ordinary scrolling, and reduced-motion support.
- Preserve the accepted V5.1 design. Do not alter the credential's 2:3 artwork, lanyard physics, or production fallback without approval.
- Keep the lanyard playground development-only and out of production navigation and sitemap.
- Do not change deployment configuration or add dependencies without approval.

## Accessibility and Inclusion

Use semantic landmarks and headings, keyboard-operable navigation and controls, visible focus, meaningful image alternatives, accessible project dialogs, touch-friendly interactions, and a reduced-motion path that uses the static credential.
