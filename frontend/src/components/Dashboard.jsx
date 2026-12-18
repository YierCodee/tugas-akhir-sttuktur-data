const BAR_WARNA = ["bg-primary/30", "bg-primary/50", "bg-primary/40", "bg-accent/75", "bg-accent"];

function Kartu({ judul, ikon, warnaIkon, nilai, warnaNilai, sub }) {
  return (
    <article className="h-full rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-gutter-xl shadow-xl flex flex-col justify-between gap-gutter-md">
      <header className="flex items-center justify-between gap-gutter-sm">
        <h2 className="font-title text-title-md text-on-surface">{judul}</h2>
        <span className={`inline-flex items-center justify-center w-9 h-9 rounded-md ${warnaIkon}`}>
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">{ikon}</span>
        </span>
      </header>
      <div className="flex flex-col gap-gutter-xs">
        <p className={`font-mono text-headline-lg tabular-nums ${warnaNilai}`}>{nilai}</p>
        <p className="font-body text-body-md text-on-surface-variant">{sub}</p>
      </div>
    </article>
  );
}

export default function Dashboard({ daftar, onLihatData }) {
  const total = daftar.length;
  const hitung = (j) => daftar.filter((k) => k.jenjang === j).length;
  const totalRiwayat = daftar.reduce((s, k) => s + k.riwayat.length, 0);
  const aktif = daftar.filter((k) => ["DAD", "DAM", "DAP"].includes(k.jenjang)).length;
  const persen = total ? Math.round((aktif / total) * 100) : 0;
  const komisariat = new Set(daftar.map((k) => k.komisariat)).size;
  const rata = total ? (totalRiwayat / total).toFixed(1).replace(".", ",") : "0";

  const perTahun = {};
  daftar.forEach((k) =>
    k.riwayat.forEach((r) => {
      perTahun[r.tahun] = (perTahun[r.tahun] || 0) + 1;
    }),
  );
  const tahun = Object.entries(perTahun).sort((a, b) => a[0] - b[0]).slice(-6);
  const maks = tahun.length ? Math.max(...tahun.map(([, v]) => v)) : 0;
  const puncak = tahun.length ? tahun.reduce((a, b) => (b[1] >= a[1] ? b : a)) : null;

  const aktivitas = daftar
    .flatMap((k) => k.riwayat.map((r) => ({ ...r, nama: k.nama, jenjang: k.jenjang })))
    .sort((a, b) => b.tahun - a.tahun)
    .slice(0, 4);

  return (
    <>
      {/* Header & Ringkasan Jenjang */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-on-background tracking-tight">Dashboard</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Ringkasan informasi kader dan aktivitas perkaderan terkini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm" aria-label="Ringkasan jenjang kader">
          {[
            ["Total", total, "text-primary"],
            ["DAD", hitung("DAD"), "text-on-surface"],
            ["DAM", hitung("DAM"), "text-on-surface"],
            ["DAP", hitung("DAP"), "text-on-surface"],
          ].map(([label, nilai, warna]) => (
            <div
              key={label}
              className="px-gutter-md py-gutter-xs rounded-md bg-surface/80 backdrop-blur-md border border-surface shadow-sm flex items-center gap-gutter-xs"
            >
              <span className="font-label text-label-sm text-on-surface-variant">{label}</span>
              <span className={`font-mono text-mono-md tabular-nums ${warna}`}>{nilai}</span>
            </div>
          ))}
        </div>
      </header>

      <main className="flex flex-col gap-gutter-xl">
        {/* Ringkasan 3 Card */}
        <section aria-label="Ringkasan metrik kader" className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg items-stretch">
          <Kartu
            judul="Total Kader"
            ikon="groups"
            warnaIkon="bg-primary/10 text-primary"
            nilai={total}
            warnaNilai="text-primary"
            sub={`Terdaftar di ${komisariat} komisariat aktif`}
          />
          <Kartu
            judul="Total Riwayat"
            ikon="account_tree"
            warnaIkon="bg-accent/15 text-accent"
            nilai={`${totalRiwayat} node`}
            warnaNilai="text-on-surface"
            sub={`Rata-rata ${rata} node per kader`}
          />
          <Kartu
            judul="Kaderisasi Aktif"
            ikon="workspace_premium"
            warnaIkon="bg-primary/10 text-primary"
            nilai={`${persen}%`}
            warnaNilai="text-primary"
            sub={`${aktif} dari ${total} kader berjenjang DAD–DAP`}
          />
        </section>

        <section aria-label="Grafik dan aktivitas terbaru" className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-stretch">
          {/* Grafik Aktivitas */}
          <article className="lg:col-span-5 h-full rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-gutter-xl shadow-xl flex flex-col justify-between gap-gutter-lg">
            <header className="flex items-start justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-on-surface">Grafik Aktivitas</h2>
                <p className="font-body text-body-md text-on-surface-variant">Node riwayat per tahun</p>
              </div>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-primary/10 text-primary font-label text-label-sm">Per Tahun</span>
            </header>

            {tahun.length ? (
              <div
                className="grid gap-gutter-sm items-end h-40 pt-gutter-md border-b border-border/40 pb-gutter-sm"
                style={{ gridTemplateColumns: `repeat(${tahun.length}, minmax(0, 1fr))` }}
                role="img"
                aria-label={`Grafik batang riwayat perkaderan tahun ${tahun[0][0]} hingga ${tahun[tahun.length - 1][0]}`}
              >
                {tahun.map(([t, v], i) => {
                  const terakhir = i === tahun.length - 1;
                  return (
                    <div key={t} className="flex flex-col items-center justify-end gap-gutter-xs h-full">
                      <span className={`font-mono text-mono-sm tabular-nums ${terakhir ? "text-primary" : "text-on-surface-variant"}`}>{v}</span>
                      <div
                        className={`w-full max-w-8 rounded-t ${terakhir ? "bg-primary" : BAR_WARNA[i % BAR_WARNA.length]}`}
                        style={{ height: `${Math.max((v / maks) * 96, 8)}px` }}
                      />
                      <span className="font-label text-label-sm text-on-surface-variant">{t}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex items-center justify-center h-40 border-b border-border/40 pb-gutter-sm font-body text-body-md text-on-surface-variant">
                Belum ada riwayat
              </div>
            )}

            <footer className="flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-md text-on-surface-variant">
                {puncak ? `Puncak aktivitas pada ${puncak[0]}` : "Belum ada aktivitas"}
              </span>
              <span className="font-mono text-mono-md text-primary tabular-nums">{puncak ? `${puncak[1]} node` : "0 node"}</span>
            </footer>
          </article>

          {/* Tabel Aktivitas Terbaru */}
          <article className="lg:col-span-7 h-full rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-gutter-xl shadow-xl flex flex-col gap-gutter-lg">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-on-surface">Aktivitas Terbaru</h2>
                <p className="font-body text-body-md text-on-surface-variant">Riwayat perkaderan terkini</p>
              </div>
              <button
                type="button"
                onClick={onLihatData}
                className="px-gutter-md py-gutter-xs rounded bg-secondary text-on-secondary border border-border/70 font-label text-label-sm hover:bg-surface-variant"
              >
                Lihat Data Kader
              </button>
            </header>

            <div className="w-full overflow-x-auto rounded-md border border-border/50">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-variant/80 border-b border-border/50">
                  <tr>
                    {["Tahun", "Kader", "Aktivitas", "Jenjang"].map((h, i) => (
                      <th
                        key={h}
                        scope="col"
                        className={`px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider ${i === 3 ? "text-right" : ""}`}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {aktivitas.map((a, i) => (
                    <tr key={`${a.nama}-${a.kegiatan}-${a.tahun}-${i}`} className="hover:bg-surface-variant/60 transition-colors duration-state-change">
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">{a.tahun}</td>
                      <td className="px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface">{a.nama}</td>
                      <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface-variant">
                        {a.kegiatan}
                        {a.ket ? ` · ${a.ket}` : ""}
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-right">
                        <span
                          className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full border font-label text-label-sm ${
                            a.jenjang === "Belum"
                              ? "bg-surface-variant text-on-surface-variant border-border/70"
                              : "bg-primary/10 text-primary border-primary/20"
                          }`}
                        >
                          {a.jenjang}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {aktivitas.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-gutter-md py-section text-center font-body text-body-md text-on-surface-variant">
                        Belum ada riwayat perkaderan
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      </main>
    </>
  );
}
