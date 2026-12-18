import { useState } from "react";
import { tambahKader, ubahKader } from "../api";

const KOSONG = { nim: "", nama: "", komisariat: "", angkatan: "", jenjang: "Belum" };

const INPUT =
  "w-full rounded-md border border-border bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:ring-2 focus:ring-ring/40";

export default function KaderForm({ onSukses, awal, onBatal }) {
  const [f, setF] = useState(
    awal
      ? {
          nim: awal.nim,
          nama: awal.nama,
          komisariat: awal.komisariat,
          angkatan: String(awal.angkatan),
          jenjang: awal.jenjang,
        }
      : KOSONG,
  );
  const [error, setError] = useState("");

  const ubah = (e) => setF({ ...f, [e.target.name]: e.target.value });

  async function kirim(e) {
    e.preventDefault();
    try {
      if (awal) {
        await ubahKader(awal.nim, {
          nama: f.nama,
          komisariat: f.komisariat,
          angkatan: Number(f.angkatan),
          jenjang: f.jenjang,
        });
      } else {
        await tambahKader({ ...f, angkatan: Number(f.angkatan) });
      }
      setF(KOSONG);
      setError("");
      onSukses();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form
      onSubmit={kirim}
      className="rounded-lg bg-surface/80 backdrop-blur-md border border-surface p-gutter-xl shadow-xl flex flex-col gap-gutter-md"
    >
      <h2 className="font-title text-title-md text-on-surface">{awal ? "Edit Kader" : "Tambah Kader"}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-end">
        <input
          className={`${INPUT} ${awal ? "bg-surface-variant/60 text-on-surface-variant cursor-not-allowed" : ""}`}
          name="nim"
          placeholder="NIM"
          value={f.nim}
          onChange={ubah}
          readOnly={!!awal}
        />
        <input className={INPUT} name="nama" placeholder="Nama" value={f.nama} onChange={ubah} />
        <input className={INPUT} name="komisariat" placeholder="Komisariat" value={f.komisariat} onChange={ubah} />
        <input className={INPUT} name="angkatan" type="number" placeholder="Angkatan" value={f.angkatan} onChange={ubah} />
        <select className={INPUT} name="jenjang" value={f.jenjang} onChange={ubah}>
          {["Belum", "DAD", "DAM", "DAP"].map((j) => (
            <option key={j}>{j}</option>
          ))}
        </select>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="submit"
            className="rounded-md bg-primary text-on-primary px-gutter-lg py-gutter-sm font-label text-label-lg hover:opacity-90 transition-opacity duration-state-change"
          >
            {awal ? "Perbarui" : "Simpan"}
          </button>
          {awal && (
            <button
              type="button"
              onClick={onBatal}
              className="rounded-md bg-secondary text-on-secondary border border-border/70 px-gutter-md py-gutter-sm font-label text-label-lg hover:bg-surface-variant"
            >
              Batal
            </button>
          )}
        </div>
      </div>
      {error && <p className="font-label text-label-sm text-destructive">{error}</p>}
    </form>
  );
}
