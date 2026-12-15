const API = "http://127.0.0.1:5000";

async function req(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Terjadi kesalahan");
  return data;
}

// READ
export const getKader = (q = "") =>
  req(`/kader?q=${encodeURIComponent(q)}&sort=nama`);
export const getDetail = (nim) => req(`/kader/${nim}`);

// CREATE
export const tambahKader = (body) =>
  req("/kader", { method: "POST", body: JSON.stringify(body) });
export const tambahRiwayat = (nim, body) =>
  req(`/kader/${nim}/riwayat`, { method: "POST", body: JSON.stringify(body) });

// UPDATE
export const ubahKader = (nim, body) =>
  req(`/kader/${nim}`, { method: "PUT", body: JSON.stringify(body) });

// DELETE
export const hapusKader = (nim) => req(`/kader/${nim}`, { method: "DELETE" });
export const hapusRiwayat = (nim, kegiatan) =>
  req(`/kader/${nim}/riwayat/${encodeURIComponent(kegiatan)}`, { method: "DELETE" });