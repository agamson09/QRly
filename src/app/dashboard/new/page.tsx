"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { renderQrToCanvas, buildQrSvg } from "@/lib/qr-client";

type Saved = { id: string; slug: string; shortUrl: string };

export default function NewQrPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [targetUrl, setTargetUrl] = useState("");
  const [fgColor, setFgColor] = useState("#000000");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Live style preview (dummy payload — the real short URL exists after saving).
  useEffect(() => {
    if (!canvasRef.current) return;
    renderQrToCanvas("https://qrly.app/preview", { fgColor, bgColor, logoUrl }, 256, canvasRef.current).catch(() => {});
  }, [fgColor, bgColor, logoUrl]);

  async function handleLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return setLogoUrl(null);
    if (file.size > 300_000) {
      setError("Logo must be smaller than 300 KB.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => setLogoUrl(reader.result as string);
    reader.readAsDataURL(file);
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/qrcodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, targetUrl, fgColor, bgColor, logoUrl }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create QR code");
      setSaved(data as Saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create QR code");
    } finally {
      setSaving(false);
    }
  }

  function downloadPng() {
    if (!saved) return;
    const canvas = document.createElement("canvas");
    renderQrToCanvas(saved.shortUrl, { fgColor, bgColor, logoUrl }, 1024, canvas)
      .then(() => {
        const a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = `${title || "qrcode"}.png`;
        a.click();
      })
      .catch(() => alert("Could not export PNG. Try again."));
  }

  async function downloadSvg() {
    if (!saved) return;
    try {
      const svg = await buildQrSvg(saved.shortUrl, { fgColor, bgColor, logoUrl });
      const blob = new Blob([svg], { type: "image/svg+xml" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${title || "qrcode"}.svg`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch {
      alert("Could not export SVG. Try again.");
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/dashboard" className="text-sm text-neutral-500 hover:underline">
        ← Back to all QR codes
      </Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">Create a QR code</h1>

      <div className="grid gap-8 md:grid-cols-[1fr_auto]">
        {/* Form */}
        <div className="space-y-4">
          <div>
            <label htmlFor="title" className="mb-1 block text-sm font-medium">Title</label>
            <input
              id="title" type="text" placeholder="e.g. Restaurant menu"
              value={title} onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 outline-none focus:border-indigo-500 dark:border-neutral-700"
            />
          </div>
          <div>
            <label htmlFor="url" className="mb-1 block text-sm font-medium">Destination URL</label>
            <input
              id="url" type="text" placeholder="https://example.com/menu"
              value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 outline-none focus:border-indigo-500 dark:border-neutral-700"
            />
            <p className="mt-1 text-xs text-neutral-500">
              This is where scanners will land — and you can change it anytime without reprinting the QR.
            </p>
          </div>
          <div className="flex gap-4">
            <div>
              <label htmlFor="fg" className="mb-1 block text-sm font-medium">Code color</label>
              <input id="fg" type="color" value={fgColor}
                onChange={(e) => setFgColor(e.target.value)}
                className="h-10 w-16 cursor-pointer rounded border border-neutral-300 dark:border-neutral-700" />
            </div>
            <div>
              <label htmlFor="bg" className="mb-1 block text-sm font-medium">Background</label>
              <input id="bg" type="color" value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-10 w-16 cursor-pointer rounded border border-neutral-300 dark:border-neutral-700" />
            </div>
            <div className="flex-1">
              <label htmlFor="logo" className="mb-1 block text-sm font-medium">Center logo (optional)</label>
              <input
                id="logo" type="file" accept="image/png,image/jpeg,image/webp"
                onChange={handleLogo}
                className="w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-indigo-700 dark:file:bg-indigo-950 dark:file:text-indigo-300"
              />
              {logoUrl && (
                <button onClick={() => setLogoUrl(null)} className="mt-1 text-xs text-red-500 hover:underline">
                  Remove logo
                </button>
              )}
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">{error}</p>
          )}

          {!saved ? (
            <button
              onClick={handleSave}
              disabled={saving || !title.trim() || !targetUrl.trim()}
              className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
            >
              {saving ? "Creating…" : "Create QR code"}
            </button>
          ) : (
            <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm dark:border-emerald-900 dark:bg-emerald-950">
              <p className="font-semibold text-emerald-700 dark:text-emerald-300">✅ QR code created!</p>
              <p className="break-all rounded-lg bg-white px-3 py-2 font-mono text-xs dark:bg-neutral-900">
                {saved.shortUrl}
              </p>
              <p className="text-xs text-emerald-800/70 dark:text-emerald-200/60">
                The QR now encodes this short link — downloads below use it, so scans get tracked.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button onClick={downloadPng} className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-500">
                  Download PNG
                </button>
                <button onClick={downloadSvg} className="rounded-lg border border-neutral-300 px-4 py-2 font-semibold hover:bg-white dark:border-neutral-700 dark:hover:bg-neutral-900">
                  Download SVG
                </button>
                <Link href={`/dashboard/${saved.id}`} className="rounded-lg border border-neutral-300 px-4 py-2 font-semibold hover:bg-white dark:border-neutral-700 dark:hover:bg-neutral-900">
                  View analytics →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Preview */}
        <div className="order-first flex flex-col items-center gap-2 md:order-last">
          <canvas ref={canvasRef} className="rounded-xl border border-neutral-200 dark:border-neutral-800" />
          <p className="text-xs text-neutral-400">Live preview · actual QR encodes your short link</p>
        </div>
      </div>
    </div>
  );
}
