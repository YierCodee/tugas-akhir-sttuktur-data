import json, os, shutil
from structures import Kader, tambah_riwayat, kader_ke_dict
FILE = os.path.join(os.path.dirname(__file__), "kader.json")

def muat(daftar):
    daftar.clear()
    if not os.path.exists(FILE):
        return True
    try:
        with open(FILE, encoding="utf-8") as f:
            data = json.load(f)
        for d in data:
            k = Kader(d["nim"], d["nama"], d["komisariat"], d["angkatan"], d["jenjang"])
            for r in d.get("riwayat", []):
                tambah_riwayat(k, r["kegiatan"], r["tahun"], r["ket"])
            daftar.append(k)
        return True
    except (json. JSONDecodeError, KeyError):
        print("kader.json rusak periksa formatnya")

def simpan(daftar):
    if os.path.exists(FILE):
        shutil.copy(FILE, FILE + ".bak")
    with open(FILE, "w", encoding="utf-8") as f:
        json.dump([kader_ke_dict (k) for k in daftar], f, indent=2, ensure_ascii=False)