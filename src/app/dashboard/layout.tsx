import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import LogoutButton from "./logout-button";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-neutral-200 dark:border-neutral-800">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold">
              <span className="grid size-7 place-items-center rounded-lg bg-indigo-600 text-sm text-white">▦</span>
              QRly
            </Link>
            <nav className="text-sm text-neutral-600 dark:text-neutral-400">
              <Link href="/dashboard" className="hover:text-neutral-900 dark:hover:text-white">
                My QR codes
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {user && (
              <span className="hidden text-neutral-500 sm:inline">
                Hi, <strong className="font-semibold">{user.name}</strong>
              </span>
            )}
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
