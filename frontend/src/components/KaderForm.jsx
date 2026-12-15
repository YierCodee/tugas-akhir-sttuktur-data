import { useState } from "react";
import { tambahKader } from "../api";

const KOSONG = { nim: "", nama: "", komisariat: "", angkatan: "", jenjang: "Belum" };

export default function KaderForm({ onSukses }) {
  const [f, setF] = useState(KOSONG);
  const [error, setError] = useState("");

  const ubah = (e) => setF({ ...f, [e.target.name]: e.target.value });

  async function kirim(e) {
    e.preventDefault();
    try {
      await tambahKader({ ...f, angkatan: Number(f.angkatan) });
      setF(KOSONG);
      setError("");
      onSukses();
    } catch (err) { 
      setError(err.message);          
    }
  }

  return (
    <form onSubmit={kirim} className="card">
      <h3>Tambah Kader</h3>
      <input name="nim" placeholder="NIM" value={f.nim} onChange={ubah} />
      <input name="nama" placeholder="Nama" value={f.nama} onChange={ubah} />
      <input name="komisariat" placeholder="Komisariat" value={f.komisariat} onChange={ubah} />
      <input name="angkatan" type="number" placeholder="Angkatan" value={f.angkatan} onChange={ubah} />
      <select name="jenjang" value={f.jenjang} onChange={ubah}>
        {["Belum", "DAD", "DAM", "DAP"].map((j) => <option key={j}>{j}</option>)}
      </select>
      <button type="submit">Simpan</button>
      {error && <p className="error">{error}</p>}
    </form>
  );
}