import Link from "next/link";
import Image from "next/image";
import QRCode from "qrcode";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "My QR codes" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const hdrs = await headers();
  const host = hdrs.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";

  const qrCodes = await db.qrCode.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { scans: true } },
      scans: { orderBy: { scannedAt: "desc" }, take: 1 },
    },
  });

  // Mini previews rendered server-side.
  const previews = await Promise.all(
    qrCodes.map(async (q) => ({
      id: q.id,
      dataUrl: await QRCode.toDataURL(`${proto}://${host}/r/${q.slug}`, {
        width: 160,
        margin: 1,
        errorCorrectionLevel: "H",
        color: { dark: q.fgColor, light: q.bgColor },
      }).catch(() => null),
    }))
  );
  const previewMap = new Map(previews.map((p) => [p.id, p.dataUrl]));

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My QR codes</h1>
        <Link
          href="/dashboard/new"
          className="rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500"
        >
          + New QR code
        </Link>
      </div>

      {qrCodes.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-neutral-300 py-16 text-center dark:border-neutral-700">
          <span className="text-4xl">▦</span>
          <h2 className="font-semibold">No QR codes yet</h2>
          <p className="max-w-xs text-sm text-neutral-500">
            Create your first trackable QR code — it takes less than a minute.
          </p>
          <Link
            href="/dashboard/new"
            className="mt-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-semibold text-white hover:bg-indigo-500"
          >
            Create one now
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {qrCodes.map((q) => {
            const lastScan = q.scans[0]?.scannedAt;
            return (
              <li key={q.id}>
                <Link
                  href={`/dashboard/${q.id}`}
                  className="block rounded-2xl border border-neutral-200 p-5 transition-shadow hover:shadow-md dark:border-neutral-800"
                >
                  <div className="flex items-start gap-4">
                    {previewMap.get(q.id) && (
                      <Image
                        src={previewMap.get(q.id)!} alt={`QR for ${q.title}`}
                        width={72} height={72} unoptimized
                        className="size-[72px] shrink-0 rounded-lg border border-neutral-100 dark:border-neutral-800"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold">{q.title}</h3>
                      <p className="truncate text-xs text-neutral-500">/r/{q.slug}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            q.isActive
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
                          }`}
                        >
                          {q.isActive ? "Active" : "Paused"}
                        </span>
                        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {q._count.scans} scan{q._count.scans === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 truncate text-xs text-neutral-400">
                    → {q.targetUrl}
                  </p>
                  {lastScan && (
                    <p className="mt-1 text-xs text-neutral-400">
                      Last scan:{" "}
                      {new Date(lastScan).toLocaleDateString("en-US", {
                        month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
