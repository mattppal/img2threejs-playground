# img2threejs Playground

Single-user web playground that demonstrates the **output** of [img2threejs](https://github.com/img2threejs/img2threejs): a reference photo becomes editable procedural Three.js **code** (a `create*Model()` factory returning a `THREE.Group` built from primitives and shaders), not a downloaded mesh or GLB.

This repo does **not** embed the full img2threejs agent skill or multi-pass vision loop. It ships one agent-generated hard-surface sample ([`createInstantCameraModel.ts`](src/models/createInstantCameraModel.ts)): an AI agent visually analyzed the bundled reference photo (`public/instant-camera-reference.webp`) following the img2threejs staged methodology (image analysis → detail inventory → blockout → form → materials) and authored the procedural factory, in the style of factories in the [img2threejs showcase](https://github.com/img2threejs/img2threejs-showcase).

Scope and deferred work are documented in [PLAN.md](./PLAN.md).

## Quick start

Requires [Bun](https://bun.sh) (see [`bunfig.toml`](./bunfig.toml) for install policy).

```bash
bun install
bun run dev
```

Open the URL Vite prints (typically `http://localhost:5173`). You should immediately see:

- Reference photo of a retro instant camera (upload replaces the left panel only)
- Orbitable procedural instant camera in the center canvas
- TypeScript factory source with **Copy** and **Download**

## Scripts

| Command        | Description              |
| -------------- | ------------------------ |
| `bun run dev`  | Vite dev server          |
| `bun run build`| Production build         |
| `bun run preview` | Preview production build |

## Stack

- Bun + Vite + React + TypeScript
- `@react-three/fiber` + `@react-three/drei` + `three`
- Tailwind CSS + minimalist shadcn-style UI primitives

## Links

- Upstream skill: https://github.com/img2threejs/img2threejs
- Showcase factories: https://github.com/img2threejs/img2threejs-showcase
- MVP plan: [PLAN.md](./PLAN.md)
