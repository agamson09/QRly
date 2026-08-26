import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import ScanCharts from "./scan-charts";
import EditQrForm from "./edit-form";

export const metadata = { title: "Analytics" };

const DAY_MS = 24 * 60 * 60 * 1000;

export default async function QrDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;
  const { id } = await params;

  const qr = await db.qrCode.findFirst({
    where: { id, userId: user.id },
    include: { scans: { orderBy: { scannedAt: "asc" } } },
  });
  if (!qr) notFound();

  const hdrs = await headers();
  const host = hdrs.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const shortUrl = `${proto}://${host}/r/${qr.slug}`;

  // --- Aggregations -------------------------------------------------------
  const totalScans = qr.scans.length;

  // Daily counts for the last 30 days.
  const daily: { date: string; count: number }[] = [];
  const byDay = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    byDay.set(new Date(Date.now() - i * DAY_MS).toISOString().slice(0, 10), 0);
  }
  for (const s of qr.scans) {
    const key = new Date(s.scannedAt).toISOString().slice(0, 10);
    if (byDay.has(key)) byDay.set(key, (byDay.get(key) ?? 0) + 1);
  }
  for (const [date, count] of byDay) daily.push({ date, count });

  function tally<K extends string>(items: (K | null | undefined)[]) {
    const m = new Map<K, number>();
    for (const it of items) if (it) m.set(it as K, (m.get(it as K) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }

  const devices = tally(qr.scans.map((s) => s.deviceType));
  const browsers = tally(qr.scans.map((s) => s.browser)).slice(0, 6);
  const locations = tally(qr.scans.map((s) => [s.city, s.country].filter(Boolean).join(", ") || null)).slice(0, 6);

  const previewDataUrl = await QRCode.toDataURL(shortUrl, {
    width: 200, margin: 1, errorCorrectionLevel: "H",
    color: { dark: qr.fgColor, light: qr.bgColor },
  }).catch(() => null);

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/dashboard" className="text-sm text-neutral-500 hover:underline">
        ← Back to all QR codes
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{qr.title}</h1>
          <p className="mt-1 break-all font-mono text-xs text-neutral-500">{shortUrl}</p>
          <p className="mt-1 max-w-md truncate text-sm text-neutral-400">→ {qr.targetUrl}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium ${
            qr.isActive
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
              : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
          }`}
        >
          {qr.isActive ? "● Active" : "○ Paused"}
        </span>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total scans" value={String(totalScans)} />
        <StatCard
          label="Last 7 days"
          value={String(
            qr.scans.filter((s) => Date.now() - new Date(s.scannedAt).getTime() <= 7 * DAY_MS).length
          )}
        />
        <StatCard
          label="Top device"
          value={devices[0]?.[0] ? devices[0][0][0].toUpperCase() + devices[0][0].slice(1) : "—"}
        />
      </div>

      {/* Charts */}
      <ScanCharts
        daily={daily}
        devices={devices}
        browsers={browsers}
        locations={locations}
      />

      {/* Manage */}
      <section className="mt-10 grid gap-8 md:grid-cols-[1fr_260px]">
        <EditQrForm
          id={qr.id}
          initialTitle={qr.title}
          initialTargetUrl={qr.targetUrl}
          isActive={qr.isActive}
        />
        <aside className="flex flex-col items-center gap-3 self-start rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
          {previewDataUrl && (
            <Image src={previewDataUrl} alt={`QR for ${qr.title}`} width={180} height={180} unoptimized />
          )}
          <p className="text-center text-xs text-neutral-400">
            This printed code never changes — only where it points does.
          </p>
        </aside>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
}
