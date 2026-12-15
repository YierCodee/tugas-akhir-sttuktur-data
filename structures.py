from dataclasses import dataclass
from typing import Optional

@dataclass
class Riwayat:
    kegiatan : str
    tahun : int
    ket : str
    next : Optional["Riwayat"] = None

@dataclass
class Kader:
    nim : str
    nama : str
    komisariat : str
    angkatan : int
    jenjang : str
    head : Optional[Riwayat] = None


# Tambah riwayat
def tambah_riwayat(kader, kegiatan, tahun, ket):
    node = Riwayat(kegiatan, tahun, ket)
    if kader.head is None:
        kader.head = node
        return
    cur = kader.head
    while cur.next:
        cur = cur.next
    cur.next = node

def hapus_riwayat(kader, kegiatan):
    cur, prev = kader.head, None
    while cur : 
        if cur.kegiatan == kegiatan:
            if prev:
                prev.next = cur.next
            else:
                kader.head = cur.next
            return True
        prev, cur = cur, cur.next
    return False

def riwayat_ke_list(kader):
    hasil, cur = [], kader.head
    while cur:
        hasil.append({"kegiatan": cur.kegiatan, "tahun": cur.tahun, "ket": cur.ket})
        cur = cur.next
    return hasil

def cari_kader(daftar, nim):         # linear search
    for k in daftar:
        if k.nim == nim:
            return k
    return None

def hapus_kader(daftar, nim):
    for i, k in enumerate(daftar):
        daftar.pop(i)
        return True
    return False

def kader_ke_dict(k):
    return {"nim": k.nim, "nama": k.nama, "komisariat": k.komisariat,
            "angkatan": k.angkatan, "jenjang": k.jenjang,
            "riwayat": riwayat_ke_list(k)}


if __name__ == "__main__":
    k = Kader("1", "Ahmad", "FT", 2024, "DAD")
    tambah_riwayat(k, "DAD", 2024, "Lulus")
    tambah_riwayat(k, "Pelatihan", 2025, "Peserta")
    print(riwayat_ke_list(k))
    hapus_riwayat(k, "DAD")
    print(riwayat_ke_list(k))

