import { useState } from 'react'
import factorySource from './models/createInstantCameraModel.ts?raw'
import { ReferencePanel, SourcePanel } from './components/PlaygroundPanels'
import { SceneViewport } from './components/SceneViewport'

const DEFAULT_REFERENCE = '/instant-camera-reference.webp'
const FACTORY_FILENAME = 'createInstantCameraModel.ts'

/** Shared panel height below header on large screens */
const PANEL_HEIGHT =
  'min(420px, calc(100svh - 11rem))' as const

export default function App() {
  const [referenceUrl, setReferenceUrl] = useState(DEFAULT_REFERENCE)

  return (
    <div className="flex min-h-svh flex-col bg-neutral-50 text-neutral-900">
      <header className="shrink-0 border-b border-neutral-200 bg-white px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
              img2threejs playground
            </p>
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              Photo → procedural Three.js code
            </h1>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-neutral-600">
            <a
              className="underline decoration-neutral-300 underline-offset-2 hover:text-neutral-900"
              href="https://github.com/img2threejs/img2threejs"
              target="_blank"
              rel="noreferrer"
            >
              img2threejs
            </a>{' '}
            is an agent skill pipeline that sculpts hard-surface objects into{' '}
            <code className="rounded bg-neutral-100 px-1 py-0.5 text-xs">create*Model()</code>{' '}
            factories. This MVP shows the output side-by-side with its reference — no mesh export.
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 p-4 lg:flex-row lg:items-start">
        <section
          className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white p-4 shadow-sm lg:w-[min(100%,360px)]"
          style={{ height: PANEL_HEIGHT }}
        >
          <ReferencePanel
            referenceUrl={referenceUrl}
            onReferenceChange={setReferenceUrl}
          />
        </section>

        <section
          className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm lg:min-w-0 lg:flex-1"
          style={{ height: PANEL_HEIGHT }}
        >
          <div className="shrink-0 border-b border-neutral-200 px-4 py-3">
            <h2 className="text-sm font-medium text-neutral-900">Live scene</h2>
            <p className="text-xs text-neutral-500">Drag to orbit · scroll to zoom</p>
          </div>
          <div className="relative min-h-0 flex-1">
            <SceneViewport />
          </div>
        </section>

        <section
          className="flex w-full shrink-0 flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white p-4 shadow-sm lg:w-[min(100%,480px)]"
          style={{ height: PANEL_HEIGHT }}
        >
          <SourcePanel source={factorySource} filename={FACTORY_FILENAME} />
        </section>
      </main>
    </div>
  )
}
