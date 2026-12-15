import { useEffect, useState } from "react";
import { getDetail, ubahKader, tambahRiwayat, hapusRiwayat } from "../api";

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

  if (!k) return <p>Memuat...</p>;

  return (
    <div className="card">
      <button onClick={onTutup}>← Kembali</button>
      <h2>{k.nama} <small>({k.nim})</small></h2>
      <p>{k.komisariat} · Angkatan {k.angkatan}</p>

      <label>Jenjang:{" "}
        <select value={k.jenjang} onChange={gantiJenjang}>
          {["Belum", "DAD", "DAM", "DAP"].map((j) => <option key={j}>{j}</option>)}
        </select>
      </label>

      <h3>Riwayat Perkaderan (Linked List)</h3>
      <div className="chain">
        <span className="head">HEAD</span>
        {k.riwayat.map((x) => (
          <span key={x.kegiatan} className="chain-item">
            <span className="arrow">→</span>
            <div className="node">
              <b>{x.kegiatan}</b>
              <div>{x.tahun} · {x.ket}</div>
              <button onClick={() => hapusNode(x.kegiatan)}>Hapus</button>
            </div>
          </span>
        ))}
        <span className="arrow">→</span><span className="null">NULL</span>
      </div>

      <form onSubmit={simpanRiwayat}>
        <h4>Tambah Riwayat</h4>
        <input placeholder="Kegiatan" value={r.kegiatan} onChange={(e) => setR({ ...r, kegiatan: e.target.value })} />
        <input type="number" placeholder="Tahun" value={r.tahun} onChange={(e) => setR({ ...r, tahun: e.target.value })} />
        <input placeholder="Keterangan" value={r.ket} onChange={(e) => setR({ ...r, ket: e.target.value })} />
        <button type="submit">Tambah</button>
      </form>
      {error && <p className="error">{error}</p>}
    </div>
  );
}