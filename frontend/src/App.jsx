import { useEffect, useState } from "react";
import { getKader, hapusKader } from "./api";
import KaderForm from "./components/KaderForm";
import DetailKader from "./components/DetailKader";
import "./App.css";

export default function App() {
  const [daftar, setDaftar] = useState([]);
  const [q, setQ] = useState("");
  const [pilih, setPilih] = useState(null);
  const [error, setError] = useState("");

  const muat = () =>
    getKader(q).then(setDaftar).catch(() => setError("Backend Flask belum jalan"));
  useEffect(() => { muat(); }, [q]);

  async function hapus(nim, nama) {
    if (!confirm(`Hapus kader ${nama} beserta seluruh riwayatnya?`)) return;
    await hapusKader(nim);
    muat();
  }

  return (
    <div className="container">
      <h1>KADERBASE</h1>
      {error && <p className="error">{error}</p>}

      {pilih ? (
        <DetailKader nim={pilih} onTutup={() => setPilih(null)} onBerubah={muat} />
      ) : (
        <>
          <KaderForm onSukses={muat} />
          <input
            className="cari"
            placeholder="Cari nama atau NIM..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <table>
            <thead>
              <tr><th>NIM</th><th>Nama</th><th>Angkatan</th><th>Jenjang</th><th>Riwayat</th><th></th></tr>
            </thead>
            <tbody>
              {daftar.map((k) => (
                <tr key={k.nim}>
                  <td>{k.nim}</td><td>{k.nama}</td><td>{k.angkatan}</td><td>{k.jenjang}</td>
                  <td>{k.riwayat.length} node</td>
                  <td>
                    <button onClick={() => setPilih(k.nim)}>Detail</button>{" "}
                    <button onClick={() => hapus(k.nim, k.nama)}>Hapus</button>
                  </td>
                </tr>
              ))}
              {daftar.length === 0 && <tr><td colSpan="6">Belum ada data</td></tr>}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}