"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function EditQrForm({
  id,
  initialTitle,
  initialTargetUrl,
  isActive,
}: {
  id: string;
  initialTitle: string;
  initialTargetUrl: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [targetUrl, setTargetUrl] = useState(initialTargetUrl);
  const [active, setActive] = useState(isActive);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/qrcodes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, targetUrl, isActive: active }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      setMessage("Saved ✓ — new scans now use this destination.");
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    await fetch(`/api/qrcodes/${id}`, { method: "DELETE" });
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form
      onSubmit={save}
      className="space-y-4 rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800"
    >
      <h2 className="font-semibold">Manage</h2>

      <div>
        <label htmlFor="etitle" className="mb-1 block text-sm font-medium">Title</label>
        <input
          id="etitle" type="text" value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 outline-none focus:border-indigo-500 dark:border-neutral-700"
        />
      </div>
      <div>
        <label htmlFor="eurl" className="mb-1 block text-sm font-medium">Destination URL</label>
        <input
          id="eurl" type="text" value={targetUrl}
          onChange={(e) => setTargetUrl(e.target.value)}
          className="w-full rounded-lg border border-neutral-300 bg-transparent px-3 py-2 outline-none focus:border-indigo-500 dark:border-neutral-700"
        />
        <p className="mt-1 text-xs text-neutral-500">
          Changing this instantly redirects all future scans. The QR itself stays valid.
        </p>
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox" checked={active}
          onChange={(e) => setActive(e.target.checked)}
          className="size-4 accent-indigo-600"
        />
        Active (scans redirect & get tracked)
      </label>

      {message && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          {message}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="submit" disabled={saving || !title.trim() || !targetUrl.trim()}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
        {confirmDelete ? (
          <>
            <button
              type="button" onClick={remove}
              className="rounded-xl bg-red-600 px-4 py-2.5 font-semibold text-white hover:bg-red-500"
            >
              Yes, delete
            </button>
            <button
              type="button" onClick={() => setConfirmDelete(false)}
              className="rounded-xl border border-neutral-300 px-4 py-2.5 font-semibold dark:border-neutral-700"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button" onClick={() => setConfirmDelete(true)}
            className="ml-auto rounded-xl border border-red-200 px-4 py-2.5 font-semibold text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
          >
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
