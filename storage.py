import json, os, shutil
from structures import Kader, tambah_riwayat, kader_ke_dict
FILE = os.path.join(os.path.dirname(__file__), "kader.json")

def muat(daftar):
    daftar.clear()
    if not os.path.exists(FILE):
        return True
    try:

    except (json. JSONDecodeError, KeyError):
        print("kader.json rusak periksa formatnya")