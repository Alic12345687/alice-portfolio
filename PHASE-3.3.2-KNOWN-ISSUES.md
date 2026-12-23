# Phase 3.3.2 known issues

## Interactive credential performance

The interactive React Three Fiber and Rapier credential has a reported severe stutter or freeze during repeated dragging and fast rotation, along with ribbon twisting. The current source contains fixes for duplicate rope constraints, per-frame ribbon allocations, and unstable ribbon orientation, but a real-browser drag profile and repeated interaction run could not be completed in the available environment.

The interactive scene is therefore retained in `app/components/Credential3DScene.tsx` but disabled in `app/components/Hero.tsx`. The supplied static credential artwork remains visible so the Hero and the rest of the portfolio stay usable. Re-enable the 3D scene only after Phase 6 verifies Chrome frame timings, repeated drag/release and rotation, pointer cancellation, scrolling, and reduced-motion behavior on desktop hardware.
