import Link from "next/link";

const FEATURES = [
  {
    icon: "🎯",
    title: "Dynamic QR codes",
    body: "The printed code never changes — but where it points can. Edit destinations anytime without reprinting anything.",
  },
  {
    icon: "📊",
    title: "Real scan analytics",
    body: "See total scans over time, plus device type, browser, OS, and rough location for every single scan.",
  },
  {
    icon: "🎨",
    title: "Make it yours",
    body: "Custom foreground/background colors and your logo in the center. Download as PNG or SVG, print-ready.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Nav */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-white">
            ▦
          </span>
          QRly
        </Link>
        <nav className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 font-medium text-neutral-600 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-500"
          >
            Get started free
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6">
        <section className="grid items-center gap-12 py-16 md:grid-cols-2">
          <div>
            <p className="mb-4 inline-block rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
              Free while in beta ✨
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              QR codes that{" "}
              <span className="text-indigo-600">tell you who scanned</span>{" "}
              them.
            </h1>
            <p className="mt-5 max-w-md text-lg text-neutral-600 dark:text-neutral-400">
              Create branded, trackable QR codes in seconds. Point them anywhere,
              change them later, and watch the analytics roll in.
            </p>
            <div className="mt-8 flex gap-3">
              <Link
                href="/register"
                className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                Create your first QR →
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-neutral-300 px-6 py-3 font-semibold hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
              >
                Log in
              </Link>
            </div>
          </div>

          {/* Decorative QR */}
          <div className="flex justify-center">
            <div className="rotate-3 rounded-3xl border border-neutral-200 bg-white p-8 shadow-xl transition-transform hover:rotate-0 dark:border-neutral-800 dark:bg-neutral-900">
              <QrDecoration />
              <p className="mt-4 text-center text-xs text-neutral-400">
                scan-me.example.com/r/demo123
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="grid gap-6 pb-24 sm:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-neutral-200 p-6 dark:border-neutral-800"
            >
              <span className="text-3xl">{f.icon}</span>
              <h3 className="mt-3 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                {f.body}
              </p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-neutral-200 py-6 text-center text-sm text-neutral-500 dark:border-neutral-800">
        Built with Next.js · Prisma · Recharts — a fullstack portfolio project.
      </footer>
    </div>
  );
}

function QrDecoration() {
  // A fake QR pattern purely decorative — real ones are generated per link.
  return (
    <div className="grid grid-cols-8 gap-1" aria-hidden>
      {Array.from({ length: 64 }).map((_, i) => (
        <div
          key={i}
          className={`size-5 rounded-[3px] ${
            [0, 1, 2, 6, 7, 8, 9, 14, 16, 18, 21, 23, 25, 27, 30, 32, 33, 35,
             37, 40, 42, 44, 46, 49, 51, 55, 56, 57, 61, 62, 63].includes(i)
              ? "bg-neutral-900 dark:bg-neutral-100"
              : "bg-neutral-200 dark:bg-neutral-800"
          }`}
        />
      ))}
    </div>
  );
}
