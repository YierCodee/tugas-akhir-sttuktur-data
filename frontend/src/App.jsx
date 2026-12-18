import { useEffect, useState } from "react";
import { getKader, hapusKader } from "./api";
import Layout from "./components/Layout";
import Dashboard from "./components/Dashboard";
import DataKader from "./components/DataKader";
import Komisariat from "./components/Komisariat";
import Visualisasi from "./components/Visualisasi";
import DetailKader from "./components/DetailKader";

export default function App() {
  const [daftar, setDaftar] = useState([]);
  const [view, setView] = useState("dashboard");
  const [pilih, setPilih] = useState(null);
  const [error, setError] = useState("");

  const muat = () =>
    getKader().then(setDaftar).catch(() => setError("Backend Flask belum jalan"));
  useEffect(() => { muat(); }, []);

  async function hapus(nim, nama) {
    if (!confirm(`Hapus kader ${nama} beserta seluruh riwayatnya?`)) return;
    await hapusKader(nim);
    muat();
  }

  const komisariat = new Set(daftar.map((k) => k.komisariat)).size;

  return (
    <Layout view={view} onNavigate={setView} komisariat={komisariat}>
      {view === "dashboard" && (
        <Dashboard daftar={daftar} onLihatData={() => setView("data")} />
      )}
      {view === "komisariat" && <Komisariat daftar={daftar} />}
      {view === "visualisasi" && (
        <Visualisasi
          daftar={daftar}
          onKelola={(nim) => { setPilih(nim); setView("data"); }}
        />
      )}
      {view === "data" &&
        (pilih ? (
          <DetailKader nim={pilih} onTutup={() => setPilih(null)} onBerubah={muat} />
        ) : (
          <DataKader
            daftar={daftar}
            error={error}
            onPilih={setPilih}
            onHapus={hapus}
            onSukses={muat}
          />
        ))}
    </Layout>
  );
}
