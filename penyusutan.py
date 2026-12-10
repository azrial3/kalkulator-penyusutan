"""Logika Kalkulator Penyusutan Aset.

Tiga metode: garis lurus, saldo menurun ganda, dan jumlah angka tahun.
Nilai uang dibulatkan ke rupiah utuh, total beban selalu sama dengan harga
perolehan dikurangi nilai residu, dan nilai buku akhir tidak pernah di
bawah nilai residu.
"""

import json

METODE = ("garis_lurus", "saldo_menurun_ganda", "jumlah_angka_tahun")

# (label, umur manfaat tahun, tarif garis lurus, tarif saldo menurun)
KELOMPOK_HARTA = {
    "kelompok_1": ("Kelompok 1", 4, 0.25, 0.50),
    "kelompok_2": ("Kelompok 2", 8, 0.125, 0.25),
    "kelompok_3": ("Kelompok 3", 16, 0.0625, 0.125),
    "kelompok_4": ("Kelompok 4", 20, 0.05, 0.10),
    "bangunan_permanen": ("Bangunan permanen", 20, 0.05, None),
    "bangunan_tidak_permanen": ("Bangunan tidak permanen", 10, 0.10, None),
}


def _validasi(harga_perolehan, nilai_residu, umur_manfaat, metode):
    if metode not in METODE:
        raise ValueError("Metode tidak dikenal: %s" % metode)
    if harga_perolehan <= 0:
        raise ValueError("Harga perolehan harus lebih dari nol.")
    if nilai_residu < 0:
        raise ValueError("Nilai residu tidak boleh negatif.")
    if nilai_residu >= harga_perolehan:
        raise ValueError("Nilai residu harus lebih kecil dari harga perolehan.")
    if umur_manfaat < 1 or umur_manfaat > 100:
        raise ValueError("Umur manfaat harus antara 1 sampai 100 tahun.")


def _beban_mentah(harga, residu, umur, metode):
    """Daftar beban penyusutan per tahun sebelum pembulatan."""
    dasar = harga - residu
    if metode == "garis_lurus":
        return [dasar / umur] * umur
    if metode == "jumlah_angka_tahun":
        penyebut = umur * (umur + 1) / 2
        return [dasar * (umur - i) / penyebut for i in range(umur)]
    tarif = 2.0 / umur
    beban = []
    nilai_buku = float(harga)
    for i in range(umur):
        if i == umur - 1:
            beban.append(nilai_buku - residu)
        else:
            b = min(nilai_buku * tarif, nilai_buku - residu)
            beban.append(b)
            nilai_buku -= b
    return beban


def hitung_penyusutan(harga_perolehan, nilai_residu, umur_manfaat,
                      metode="garis_lurus", tahun_mulai=2026, bulan_mulai=1):
    """Hitung penyusutan aset per tahun.

    Mengembalikan dict berisi baris per tahun dan ringkasan. Semua nilai
    uang berupa bilangan bulat rupiah.
    """
    harga = int(round(harga_perolehan))
    residu = int(round(nilai_residu))
    umur = int(umur_manfaat)
    tahun_mulai = int(tahun_mulai)
    bulan_mulai = int(bulan_mulai)
    if bulan_mulai < 1 or bulan_mulai > 12:
        raise ValueError("Bulan mulai harus antara 1 sampai 12.")
    _validasi(harga, residu, umur, metode)

    mentah = _beban_mentah(harga, residu, umur, metode)
    if bulan_mulai > 1 and metode == "saldo_menurun_ganda":
        tarif = 2.0 / umur
        sisa_bulan = umur * 12
        bulan_tahun_ini = 13 - bulan_mulai
        nilai_buku = float(harga)
        mentah = []
        while sisa_bulan > 0:
            pakai = min(bulan_tahun_ini, sisa_bulan)
            if pakai >= sisa_bulan:
                beban_tahun = nilai_buku - residu
            else:
                beban_tahun = min(nilai_buku * tarif * pakai / 12,
                                  nilai_buku - residu)
            mentah.append(beban_tahun)
            nilai_buku -= beban_tahun
            sisa_bulan -= pakai
            bulan_tahun_ini = 12
    elif bulan_mulai > 1:
        porsi = (13 - bulan_mulai) / 12
        prorata = [mentah[0] * porsi]
        for i in range(1, umur):
            prorata.append(mentah[i - 1] * (1 - porsi) + mentah[i] * porsi)
        prorata.append(mentah[-1] * (1 - porsi))
        mentah = prorata
    beban = [int(round(b)) for b in mentah]
    beban[-1] += (harga - residu) - sum(beban)
    if beban[-1] < 0:
        raise ValueError("Kombinasi nilai tidak dapat disusutkan.")

    baris = []
    akumulasi = 0
    for i, b in enumerate(beban):
        akumulasi += b
        baris.append({
            "tahun": tahun_mulai + i,
            "beban": b,
            "akumulasi": akumulasi,
            "nilai_buku": harga - akumulasi,
        })

    return {
        "metode": metode,
        "harga_perolehan": harga,
        "nilai_residu": residu,
        "umur_manfaat": umur,
        "tahun_mulai": tahun_mulai,
        "bulan_mulai": bulan_mulai,
        "total_beban": akumulasi,
        "nilai_buku_akhir": baris[-1]["nilai_buku"],
        "baris": baris,
    }


def hitung_json(harga_perolehan, nilai_residu, umur_manfaat,
                metode="garis_lurus", tahun_mulai=2026, bulan_mulai=1):
    """Hasil perhitungan sebagai teks JSON."""
    try:
        hasil = hitung_penyusutan(harga_perolehan, nilai_residu,
                                  umur_manfaat, metode, tahun_mulai, bulan_mulai)
        return json.dumps({"ok": True, "hasil": hasil})
    except ValueError as galat:
        return json.dumps({"ok": False, "pesan": str(galat)})


if __name__ == "__main__":
    contoh = hitung_penyusutan(100_000_000, 10_000_000, 5, "garis_lurus", 2026)
    for b in contoh["baris"]:
        print(b["tahun"], b["beban"], b["akumulasi"], b["nilai_buku"])
