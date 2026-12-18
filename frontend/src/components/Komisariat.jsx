import { useState } from "react";

const BADGE =
  "inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-primary/10 text-primary border border-primary/20 font-label text-label-sm";

const CHIP =
  "px-gutter-md py-gutter-xs rounded-md bg-surface/80 backdrop-blur-md border border-surface shadow-sm flex items-center gap-gutter-xs";

export default function Komisariat({ daftar }) {
  const [q, setQ] = useState("");

  const kelompok = new Map();
  for (const k of daftar) {
    const nama = k.komisariat?.trim() || "Tanpa Komisariat";
    if (!kelompok.has(nama)) kelompok.set(nama, { nama, kader: 0, riwayat: 0, jenjang: {} });
    const d = kelompok.get(nama);
    d.kader += 1;
    d.riwayat += k.riwayat.length;
    d.jenjang[k.jenjang] = (d.jenjang[k.jenjang] || 0) + 1;
  }
  const semua = [...kelompok.values()].sort((a, b) => a.nama.localeCompare(b.nama));
  const hasil = semua.filter((d) => d.nama.toLowerCase().includes(q.trim().toLowerCase()));
  const jenjangTeks = (j) =>
    Object.entries(j).map(([n, c]) => `${n} ${c}`).join(" · ") || "Belum ada";

  return (
    <>
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-background tracking-tight">Komisariat</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Daftar komisariat aktif dan jumlah kader terdaftar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm" aria-label="Ringkasan komisariat">
          <div className={CHIP}>
            <span className="font-label text-label-sm text-on-surface-variant">Total</span>
            <span className="font-mono text-mono-md text-primary tabular-nums">{semua.length}</span>
          </div>
          <div className={CHIP}>
            <span className="font-label text-label-sm text-on-surface-variant">Kader</span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">{daftar.length}</span>
          </div>
        </div>
      </header>

      <main className="flex flex-col gap-gutter-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">Daftar Komisariat</h2>

          <label className="w-full sm:w-80">
            <span className="sr-only">Cari nama komisariat</span>
            <div className="relative flex items-center">
              <span
                className="material-symbols-outlined z-10 absolute left-gutter-md text-on-surface-variant text-title-md pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                placeholder="Cari nama komisariat..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="w-full pl-10 pr-gutter-md py-gutter-sm rounded bg-surface/80 backdrop-blur-md text-on-surface placeholder-on-surface-variant border border-surface shadow-sm font-body text-body-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition-colors duration-state-change"
              />
            </div>
          </label>
        </div>

        {hasil.length === 0 ? (
          <div className="rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-section text-center flex flex-col items-center gap-gutter-md shadow-xl">
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-surface-variant text-on-surface-variant">
              <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                domain_disabled
              </span>
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-title-md text-on-surface">Komisariat tidak ditemukan</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Coba kata kunci pencarian lain untuk melihat daftar komisariat.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Tabel Desktop (>= sm) */}
            <div className="hidden sm:block w-full overflow-x-auto rounded-lg bg-surface/80 backdrop-blur-md border border-surface shadow-xl">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-variant/80 border-b border-border/50">
                  <tr>
                    {["Komisariat", "Jumlah Kader", "Node Riwayat", "Jenjang"].map((h) => (
                      <th
                        key={h}
                        scope="col"
                        className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                    <th
                      scope="col"
                      className="px-gutter-lg py-gutter-md font-label text-label-sm text-on-surface-variant uppercase tracking-wider text-right"
                    >
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {hasil.map((d) => (
                    <tr key={d.nama} className="hover:bg-surface-variant/60 transition-colors duration-state-change">
                      <td className="px-gutter-lg py-gutter-md font-label text-label-lg text-on-surface">{d.nama}</td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-on-surface tabular-nums">{d.kader} kader</td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface-variant tabular-nums">{d.riwayat} node</td>
                      <td className="px-gutter-lg py-gutter-md font-mono text-mono-sm text-on-surface-variant">{jenjangTeks(d.jenjang)}</td>
                      <td className="px-gutter-lg py-gutter-md text-right">
                        <span className={BADGE}>Aktif</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Daftar Card Mobile (< sm) */}
            <div className="flex flex-col gap-gutter-md sm:hidden">
              {hasil.map((d) => (
                <article
                  key={d.nama}
                  className="rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-gutter-lg shadow-lg flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <h3 className="font-title text-title-md text-on-surface">{d.nama}</h3>
                    <span className={BADGE}>Aktif</span>
                  </div>
                  <div className="flex items-center justify-between pt-gutter-sm border-t border-border/40">
                    <span className="font-body text-body-md text-on-surface-variant">{jenjangTeks(d.jenjang)}</span>
                    <span className="font-mono text-mono-sm text-on-surface tabular-nums">
                      {d.kader} kader · {d.riwayat} node
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
