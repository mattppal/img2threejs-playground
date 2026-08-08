# img2threejs Playground — MVP Plan

## Goal
Let one user explore the core idea of [img2threejs](https://github.com/img2threejs/img2threejs): a single reference photo becomes **editable procedural Three.js code** (not a downloaded mesh).

## MVP (in)
- Vite + React + TypeScript + Three.js (React Three Fiber) playground
- Bun as runtime/package manager; `bunfig.toml` with `[install] minimumReleaseAge = 259200`
- shadcn/ui (minimalist) for chrome: upload, tabs, buttons
- Layout: reference image | orbitable 3D canvas | generated TypeScript source panel
- Ship **one** hard-surface sample reconstruction as a `create*Model()` factory (primitives/shaders only — no GLB)
- Side-by-side: show the reference photo used for that sample
- Copy / download the generated factory source
- Short README explaining img2threejs is an agent skill; this playground demos the *output*

## MVP (out)
- Full multi-pass agent sculpt pipeline / vision review loop
- Live LLM generation from arbitrary uploads (defer; UI may accept an image for the left panel only)
- Auth, multi-user, persistence, analytics
- Character / CS2 weapon specialty gates

## Tasks (outcome-oriented)
1. User can open the app and immediately orbit a procedural sample model
2. User can see the reference photo next to the live scene
3. User can read and copy the TypeScript factory that built the model
4. User understands (via short in-app copy) that img2threejs generates code, not meshes

## Stack
- Bun + Vite + React + TS — fast SPA, no server needed for MVP
- @react-three/fiber + @react-three/drei — orbit controls, canvas helpers
- three — runtime for the factory
- shadcn/ui + Tailwind — minimalist chrome
- Scaffold: `bunx create-vite@latest` (React-TS), then add R3F + shadcn

## Deferred
- "Generate" button calling an LLM / wiring the img2threejs skill
- Multiple gallery samples
- Export GLTF (ironically opposite of the thesis — skip)
