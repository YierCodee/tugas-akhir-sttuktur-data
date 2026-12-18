import { useEffect, useState } from "react";
import { getDetail, ubahKader, tambahRiwayat, hapusRiwayat } from "../api";

const INPUT =
  "w-full rounded-md border border-border bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-ring/40";

export default function DetailKader({ nim, onTutup, onBerubah }) {
  const [k, setK] = useState(null);
  const [r, setR] = useState({ kegiatan: "", tahun: "", ket: "" });
  const [error, setError] = useState("");

  const muat = () => getDetail(nim).then(setK).catch((e) => setError(e.message));
  useEffect(() => { muat(); }, [nim]);

  async function gantiJenjang(e) {
    await ubahKader(nim, { jenjang: e.target.value });
    muat(); onBerubah();
  }

  async function simpanRiwayat(e) {
    e.preventDefault();
    try {
      await tambahRiwayat(nim, { ...r, tahun: Number(r.tahun) });
      setR({ kegiatan: "", tahun: "", ket: "" });
      setError(""); muat();
    } catch (err) { setError(err.message); }
  }

  async function hapusNode(kegiatan) {
    if (!confirm(`Hapus riwayat "${kegiatan}"?`)) return;
    await hapusRiwayat(nim, kegiatan);
    muat();
  }

  if (!k) return <p className="font-body text-body-md text-on-surface-variant">Memuat...</p>;

  return (
    <div className="rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-gutter-xl shadow-xl flex flex-col gap-gutter-lg">
      <div>
        <button
          type="button"
          onClick={onTutup}
          className="px-gutter-md py-gutter-xs rounded bg-secondary text-on-secondary border border-border/70 font-label text-label-sm hover:bg-surface-variant"
        >
          ← Kembali
        </button>
      </div>

      <header className="flex flex-col gap-gutter-xs">
        <h2 className="font-headline text-headline-md text-on-surface">
          {k.nama} <span className="font-mono text-mono-sm text-on-surface-variant">({k.nim})</span>
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">{k.komisariat} · Angkatan {k.angkatan}</p>
      </header>

      <label className="flex items-center gap-gutter-sm font-label text-label-lg text-on-surface">
        Jenjang:
        <select className={`${INPUT} w-auto`} value={k.jenjang} onChange={gantiJenjang}>
          {["Belum", "DAD", "DAM", "DAP"].map((j) => <option key={j}>{j}</option>)}
        </select>
      </label>

      <section className="flex flex-col gap-gutter-sm">
        <h3 className="font-title text-title-md text-on-surface">Riwayat Perkaderan (Linked List)</h3>
        <div className="flex items-center flex-wrap gap-gutter-sm py-gutter-md overflow-x-auto">
          <span className="font-mono text-mono-sm font-semibold text-primary">HEAD</span>
          {k.riwayat.map((x) => (
            <span key={x.kegiatan} className="flex items-center gap-gutter-sm">
              <span className="text-accent" aria-hidden="true">→</span>
              <div className="rounded-md border border-accent/40 bg-surface/70 px-gutter-md py-gutter-sm min-w-[140px] flex flex-col gap-gutter-xs">
                <b className="font-label text-label-lg text-on-surface">{x.kegiatan}</b>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  {x.tahun}{x.ket ? ` · ${x.ket}` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => hapusNode(x.kegiatan)}
                  className="self-start font-label text-label-sm text-destructive hover:underline"
                >
                  Hapus
                </button>
              </div>
            </span>
          ))}
          <span className="text-accent" aria-hidden="true">→</span>
          <span className="font-mono text-mono-sm font-semibold text-primary">NULL</span>
        </div>
        {k.riwayat.length === 0 && (
          <p className="font-body text-body-md text-on-surface-variant">Belum ada riwayat</p>
        )}
      </section>

      <form onSubmit={simpanRiwayat} className="flex flex-col gap-gutter-md border-t border-border/50 pt-gutter-lg">
        <h4 className="font-title text-title-md text-on-surface">Tambah Riwayat</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
          <input className={INPUT} placeholder="Kegiatan" value={r.kegiatan} onChange={(e) => setR({ ...r, kegiatan: e.target.value })} />
          <input className={INPUT} type="number" placeholder="Tahun" value={r.tahun} onChange={(e) => setR({ ...r, tahun: e.target.value })} />
          <input className={INPUT} placeholder="Keterangan" value={r.ket} onChange={(e) => setR({ ...r, ket: e.target.value })} />
        </div>
        <button
          type="submit"
          className="self-start rounded-md bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
        >
          Tambah
        </button>
      </form>

      {error && <p className="font-label text-label-sm text-destructive">{error}</p>}
    </div>
  );
}
