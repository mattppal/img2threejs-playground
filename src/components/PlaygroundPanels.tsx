import { useRef, useState } from 'react'
import { Copy, Download, Upload } from 'lucide-react'
import { Button } from './ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'

interface ReferencePanelProps {
  referenceUrl: string
  onReferenceChange: (url: string) => void
}

export function ReferencePanel({
  referenceUrl,
  onReferenceChange,
}: ReferencePanelProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploadHint, setUploadHint] = useState<string | null>(null)

  function handleFile(file: File | undefined) {
    if (!file || !file.type.startsWith('image/')) {
      setUploadHint('Choose an image file (PNG, JPG, WebP).')
      return
    }
    const url = URL.createObjectURL(file)
    onReferenceChange(url)
    setUploadHint('Reference updated locally — generation is not wired in this MVP.')
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-neutral-900">Reference photo</h2>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="size-3.5" />
          Replace
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      <div className="flex min-h-[220px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200 p-2">
        <img
          src={referenceUrl}
          alt="Reference used for the procedural reconstruction"
          className="max-h-full max-w-full rounded object-contain"
        />
      </div>
      {uploadHint ? (
        <p className="text-xs leading-relaxed text-neutral-500">{uploadHint}</p>
      ) : (
        <p className="text-xs leading-relaxed text-neutral-500">
          Sample reference shipped with the demo. Upload swaps the left panel only.
        </p>
      )}
    </div>
  )
}

interface SourcePanelProps {
  source: string
  filename: string
}

export function SourcePanel({ source, filename }: SourcePanelProps) {
  const [copied, setCopied] = useState(false)

  async function copySource() {
    await navigator.clipboard.writeText(source)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  function downloadSource() {
    const blob = new Blob([source], { type: 'text/typescript;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <h2 className="text-sm font-medium text-neutral-900">Generated factory</h2>
      <Tabs defaultValue="source" className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <TabsList className="w-full shrink-0">
          <TabsTrigger value="source" className="flex-1">
            TypeScript
          </TabsTrigger>
          <TabsTrigger value="about" className="flex-1">
            About
          </TabsTrigger>
        </TabsList>
        <TabsContent
          value="source"
          className="mt-3 flex min-h-0 flex-1 flex-col gap-3 overflow-hidden data-[state=inactive]:hidden"
        >
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={copySource}>
              <Copy className="size-3.5" />
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={downloadSource}>
              <Download className="size-3.5" />
              Download
            </Button>
          </div>
          <pre className="min-h-0 flex-1 overflow-auto rounded-lg border border-neutral-200 bg-neutral-950 p-3 text-left text-[11px] leading-relaxed text-neutral-100">
            <code>{source}</code>
          </pre>
          <p className="text-xs leading-relaxed text-neutral-500">
            img2threejs outputs editable TypeScript like this — not a GLB download.
          </p>
        </TabsContent>
        <TabsContent
          value="about"
          className="mt-3 min-h-0 flex-1 overflow-auto data-[state=inactive]:hidden"
        >
          <div className="space-y-2 text-sm leading-relaxed text-neutral-600">
          <p>
            The real img2threejs pipeline runs inside an agent: vision passes, sculpt specs, and
            code review produce a factory file you can tweak like any other source.
          </p>
          <p>
            This playground skips generation and persistence. Uploading a photo only updates the
            reference panel so you can imagine your own input next to the sample output.
          </p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
