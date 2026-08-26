export default function NotFoundQr() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="text-6xl">🔍</span>
      <h1 className="text-2xl font-bold">QR code tidak ditemukan</h1>
      <p className="max-w-sm text-neutral-500 dark:text-neutral-400">
        Kode QR yang kamu pindai sudah dihapus atau dinonaktifkan oleh pemiliknya.
      </p>
      <a
        href="/"
        className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-500"
      >
        Kenali QRly
      </a>
    </main>
  );
}
