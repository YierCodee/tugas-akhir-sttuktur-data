import { useState } from "react";
import KaderForm from "./KaderForm";

const INPUT =
  "w-full rounded-md border border-border bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-ring/40";

export default function DataKader({ daftar, error, onPilih, onHapus, onSukses }) {
  const [q, setQ] = useState("");
  const [edit, setEdit] = useState(null);
  const hasil = daftar.filter(
    (k) => k.nama.toLowerCase().includes(q.toLowerCase()) || k.nim.includes(q),
  );

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-on-background tracking-tight">Data Kader</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Kelola data kader, riwayat, dan jenjang perkaderan.
        </p>
      </header>

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-gutter-md py-gutter-sm font-label text-label-sm text-destructive">
          {error}
        </p>
      )}

      <div id="form-kader">
        <KaderForm
          key={edit?.nim ?? "baru"}
          awal={edit}
          onBatal={() => setEdit(null)}
          onSukses={() => { setEdit(null); onSukses(); }}
        />
      </div>

      <section className="flex flex-col gap-gutter-md" aria-label="Daftar kader">
        <input
          className={INPUT}
          placeholder="Cari nama atau NIM..."
          aria-label="Cari nama atau NIM"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        <div className="w-full overflow-x-auto rounded-md border border-border/50 bg-surface/70">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-variant/80 border-b border-border/50">
              <tr>
                {["NIM", "Nama", "Angkatan", "Jenjang", "Riwayat", "Aksi"].map((h, i) => (
                  <th
                    key={h}
                    scope="col"
                    className={`px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant uppercase tracking-wider ${i === 5 ? "text-right" : ""}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/40">
              {hasil.map((k) => (
                <tr key={k.nim} className="hover:bg-surface-variant/60 transition-colors duration-state-change">
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-on-surface-variant tabular-nums">{k.nim}</td>
                  <td className="px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface">{k.nama}</td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">{k.angkatan}</td>
                  <td className="px-gutter-md py-gutter-sm">
                    <span
                      className={`inline-flex items-center px-gutter-sm py-gutter-xs rounded-full border font-label text-label-sm ${
                        k.jenjang === "Belum"
                          ? "bg-surface-variant text-on-surface-variant border-border/70"
                          : "bg-primary/10 text-primary border-primary/20"
                      }`}
                    >
                      {k.jenjang}
                    </span>
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">{k.riwayat.length} node</td>
                  <td className="px-gutter-md py-gutter-sm">
                    <div className="flex items-center justify-end gap-gutter-xs">
                      <button
                        type="button"
                        onClick={() => onPilih(k.nim)}
                        className="px-gutter-sm py-gutter-xs rounded bg-secondary text-on-secondary border border-border/70 font-label text-label-sm hover:bg-surface-variant"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEdit(k);
                          document.getElementById("form-kader")?.scrollIntoView({ block: "start" });
                        }}
                        className="px-gutter-sm py-gutter-xs rounded bg-primary/10 text-primary border border-primary/20 font-label text-label-sm hover:bg-primary/20"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onHapus(k.nim, k.nama)}
                        className="px-gutter-sm py-gutter-xs rounded bg-destructive/10 text-destructive border border-destructive/30 font-label text-label-sm hover:bg-destructive/20"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {hasil.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-gutter-md py-section text-center font-body text-body-md text-on-surface-variant">
                    Belum ada data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
