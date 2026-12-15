from flask import Flask, request, jsonify
from flask_cors import CORS
from structures import (Kader, tambah_riwayat, hapus_riwayat,cari_kader, hapus_kader, kader_ke_dict)
from storage import muat, simpan

app = Flask(__name__)
CORS(app)

daftar_kader = []
muat(daftar_kader)

JENJANG = {"belum", "DAD", "DAM", "DAP"}

def error(pesan, kode=400):
    return jsonify(error=pesan), kode


# KADER
@app.get("/kader")
def semua_kader():
    hasil = list(daftar_kader)
    q = request.args.get("q", "").lower()
    if q:
        hasil = [k for k in hasil if q in k.nama.lower() or q in k.nim]
    sort = request.args.get("sort")
    if sort == "nama":
        hasil.sort(key=lambda k: k.nama.lower())
    elif sort == "angkatan":
        hasil.sort(key=lambda k: k.angkatan)
    return jsonify([kader_ke_dict(k) for k in hasil])

@app.get("/kader/<nim>")
def satu_kader(nim):
    k = cari_kader(daftar_kader, nim)
    return jsonify(kader_ke_dict(k)) if k else error("Kader tidak ditemukan", 404)

@app.post("/kader")
def tambah_kader():
    d = request.get_json(silent=True)
    wajib = ["nim", "nama", "komisariat", "angkatan", "jenjang"]
    if any(f not in d or d[f] in ("", None) for f in wajib):
        return error("data belum lengkap")
    if d["jenjang"] not in JENJANG:
        return error("jenjang harus salah satu dari Belum, DAD, DAM, DAP")
    if cari_kader(daftar_kader, d["nim"]):
        return error("NIM sudah ada", 409)
    daftar_kader.append(Kader(d["nim"], d["nama"], d["komisariat"], int(d["angkatan"]), d["jenjang"]))
    simpan(daftar_kader)
    return jsonify(ok=True), 201

@app.put("/kader/<nim>")
def ubah_kader(nim):
    k = cari_kader(daftar_kader, nim)
    if not k:
        return error("Kader tidak ditemukan", 404)
    d = request.get_json(silent=True) or {}
    if "jenjang" in d and d["jenjang"] not in JENJANG:
        return error("jenjang tidak valid")
    for f in ["nama", "komisariat", "jenjag"]:
        if f in d :setattr(k, f, d[f])
    if "angkatan" in d: k.angkatan = int(d["angkatan"])
    simpan(daftar_kader)
    return jsonify(ok=True)

@app.delete("/kader/<nim>")
def hapus(nim):
    if not hapus_kader(daftar_kader, nim):
        return error("Kader tidak ditemukan", 404)
    simpan(daftar_kader)
    return jsonify(ok=True)


@app.post("/kader/<nim>/riwayat")
def api_tambah_riwayat(nim):
    k = cari_kader(daftar_kader, nim)
    if not k:
        return error("Kader tidak ditemukan", 404)
    d = request.get_json(silent=True) or {} 
    if not d.get("kegiatan") or "tahun" not in d:
        return error("kegiatan dan tahun wajib diisi")
    tambah_riwayat(k, d["kegiatan"], int(d["tahun"]), d.get("ket", ""))
    simpan(daftar_kader)
    return jsonify(ok=True), 201

@app.delete("/kader/<nim>/riwayat/<kegiatan>")
def api_harus_riwayat(nim, kegiatan):
    k = cari_kader(daftar_kader, nim)
    if not k:
        return error("Kader tidak ditemukan", 404)
    if not hapus_riwayat(k, kegiatan):
        simpan(daftar_kader)
        return jsonify(ok=True)

@app.get("/statistik")
def statistik():
    hitung = {}
    for k in daftar_kader:
        hitung[k.jenjang] = hitung.get(k.jenjang, 0) + 1
    return jsonify(hitung)

@app.post("/reload")
def reload_data():
    ok = muat(daftar_kader)
    return jsonify(ok=ok, jumlah=len(daftar_kader))

@app.get("/")
def index():
    return jsonify(nama="KADERBASE API", endpoint=["/kader", "/statistik"])
if __name__ == "__main__":
    app.run(debug=True, port=5000)
    