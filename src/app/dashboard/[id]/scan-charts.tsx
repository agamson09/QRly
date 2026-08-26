"use client";

import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";

const DEVICE_COLORS = ["#6366f1", "#22c55e", "#eab308"];

type Entry = [string, number];

export default function ScanCharts({
  daily,
  devices,
  browsers,
  locations,
}: {
  daily: { date: string; count: number }[];
  devices: Entry[];
  browsers: Entry[];
  locations: Entry[];
}) {
  return (
    <section className="mt-8 space-y-6">
      <ChartCard title="Scans — last 30 days">
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={daily} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#8884" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11 }}
              tickFormatter={(d: string) => d.slice(5)}
              interval={4}
            />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip
              formatter={(v) => [`${v} scan${Number(v) === 1 ? "" : "s"}`, ""]}
              labelFormatter={(l) => `Date: ${l}`}
            />
            <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid gap-6 md:grid-cols-2">
        <ChartCard title="Devices">
          {devices.length === 0 ? (
            <Empty />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={devices} dataKey={1} nameKey={0} innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {devices.map((_, i) => (
                    <Cell key={i} fill={DEVICE_COLORS[i % DEVICE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, name) => [`${v}`, `${name}`]} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <Legend entries={devices.map(([name]) => name)} colors={DEVICE_COLORS} />
        </ChartCard>

        <ChartCard title="Browsers & locations">
          {browsers.length === 0 && locations.length === 0 ? (
            <Empty />
          ) : (
            <ul className="space-y-4 text-sm">
              {browsers.length > 0 && (
                <li>
                  <p className="mb-1 font-medium text-neutral-500">Browsers</p>
                  <TallyBars entries={browsers} color="#6366f1" />
                </li>
              )}
              {locations.length > 0 && (
                <li>
                  <p className="mb-1 font-medium text-neutral-500">Locations</p>
                  <TallyBars entries={locations} color="#22c55e" />
                </li>
              )}
            </ul>
          )}
        </ChartCard>
      </div>
    </section>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-neutral-200 p-5 dark:border-neutral-800">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function TallyBars({ entries, color }: { entries: Entry[]; color: string }) {
  const max = Math.max(...entries.map(([, n]) => n));
  return (
    <ul className="space-y-1.5">
      {entries.map(([name, n]) => (
        <li key={name} className="flex items-center gap-2">
          <span className="w-28 shrink-0 truncate capitalize text-neutral-600 dark:text-neutral-300">
            {name || "Unknown"}
          </span>
          <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
            <span
              className="block h-full rounded-full"
              style={{ width: `${(n / max) * 100}%`, backgroundColor: color }}
            />
          </span>
          <span className="w-8 text-right tabular-nums text-neutral-500">{n}</span>
        </li>
      ))}
    </ul>
  );
}

function Legend({ entries, colors }: { entries: string[]; colors: string[] }) {
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-neutral-500">
      {entries.map((e, i) => (
        <li key={e} className="flex items-center gap-1.5 capitalize">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: colors[i % colors.length] }} />
          {e}
        </li>
      ))}
    </ul>
  );
}

function Empty() {
  return (
    <p className="flex h-[200px] items-center justify-center text-sm text-neutral-400">
      No scans yet — share your QR code first!
    </p>
  );
}
