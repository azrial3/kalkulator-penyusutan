"use strict";
const statusBox = document.getElementById("status");
const statusText = document.getElementById("status-text");
const hitungBtn = document.getElementById("hitung");
const unduhBtn = document.getElementById("unduh");
const hasilBox = document.getElementById("hasil");
const rupiah = new Intl.NumberFormat("id-ID");
let hitungJson = null;
let hasilTerakhir = null;
let namaAsetTerakhir = "";

function setStatus(teks, kelas) {
  statusBox.style.display = "";
  statusText.textContent = teks;
  statusBox.className = "status" + (kelas ? " " + kelas : "");
}

async function siapkanKalkulator() {
  if (typeof loadPyodide !== "function") {
    throw new Error("Pustaka tidak termuat.");
  }
  const mesin = await loadPyodide({
    indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/"
  });
  const respons = await fetch("penyusutan.py");
  if (!respons.ok) throw new Error("Berkas perhitungan tidak dapat diambil.");
  mesin.runPython(await respons.text());
  hitungJson = mesin.globals.get("hitung_json");
}

siapkanKalkulator().then(() => {
  statusBox.style.display = "none";
  hitungBtn.disabled = false;
  hitungBtn.textContent = "Hitung penyusutan";
}).catch(() => {
  setStatus("Kalkulator gagal dimuat. Periksa koneksi internet Anda lalu muat ulang halaman ini.", "error");
  hitungBtn.textContent = "Tidak tersedia";
});

document.getElementById("preset").addEventListener("change", (e) => {
  const pilihan = e.target.selectedOptions[0];
  if (e.target.value) document.getElementById("umur").value = e.target.value;
  const metode = document.getElementById("metode");
  const hint = document.getElementById("metode-hint");
  const bangunan = pilihan && pilihan.dataset.bangunan;
  const fiskal = Boolean(e.target.value);
  metode.querySelector('[value="saldo_menurun_ganda"]').disabled = Boolean(bangunan);
  metode.querySelector('[value="jumlah_angka_tahun"]').disabled = fiskal;
  if (bangunan) {
    metode.value = "garis_lurus";
    hint.textContent = "Bangunan secara fiskal hanya disusutkan dengan metode garis lurus.";
    hint.hidden = false;
  } else if (fiskal) {
    if (metode.value === "jumlah_angka_tahun") metode.value = "garis_lurus";
    hint.textContent = "Preset pajak memakai metode garis lurus atau saldo menurun. Jumlah angka tahun adalah metode akuntansi komersial.";
    hint.hidden = false;
  } else {
    hint.hidden = true;
  }
});

function formatRibuan(angka) {
  return angka.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

document.querySelectorAll('input[data-separator="ribuan"]').forEach((el) => {
  el.addEventListener("input", () => {
    const posisiKursor = el.selectionStart ?? el.value.length;
    const digitSebelumKursor =
      el.value.slice(0, posisiKursor).replace(/\D/g, "").length;
    const digit = el.value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
    el.value = formatRibuan(digit);
    let posisi = 0, terhitung = 0;
    while (posisi < el.value.length && terhitung < digitSebelumKursor) {
      if (/\d/.test(el.value[posisi])) terhitung++;
      posisi++;
    }
    el.setSelectionRange(posisi, posisi);
  });
});

function bacaAngka(id, pesan) {
  const el = document.getElementById(id);
  const err = document.getElementById(id + "-error");
  const mentah = el.dataset.separator ? el.value.replace(/\./g, "") : el.value;
  const nilai = Number(mentah);
  const sah = mentah.trim() !== "" && Number.isFinite(nilai);
  el.setAttribute("aria-invalid", sah ? "false" : "true");
  err.hidden = sah;
  err.textContent = sah ? "" : pesan;
  return sah ? nilai : null;
}

function elemen(tag, teks) {
  const el = document.createElement(tag);
  if (teks !== undefined) el.textContent = teks;
  return el;
}

function gambarGrafik(baris, harga) {
  const lebar = 720, tinggi = 240, kiri = 28, kanan = 28, atas = 16, bawah = 28;
  const maks = Math.max(harga, ...baris.map((b) => b.nilai_buku));
  const x = (i) => kiri + (lebar - kiri - kanan) * (baris.length === 1 ? 0.5 : i / (baris.length - 1));
  const y = (v) => atas + (tinggi - atas - bawah) * (1 - v / maks);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 " + lebar + " " + tinggi);
  svg.setAttribute("class", "chart");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "Grafik nilai buku menurun dari Rp" +
    rupiah.format(harga) + " menjadi Rp" +
    rupiah.format(baris[baris.length - 1].nilai_buku));
  const titik = baris.map((b, i) => x(i).toFixed(1) + "," + y(b.nilai_buku).toFixed(1));
  const area = document.createElementNS(svg.namespaceURI, "polygon");
  area.setAttribute("points", titik.join(" ") + " " +
    x(baris.length - 1).toFixed(1) + "," + (tinggi - bawah) + " " +
    x(0).toFixed(1) + "," + (tinggi - bawah));
  area.setAttribute("fill", "#0F766E");
  area.setAttribute("fill-opacity", "0.14");
  svg.appendChild(area);
  const garis = document.createElementNS(svg.namespaceURI, "polyline");
  garis.setAttribute("points", titik.join(" "));
  garis.setAttribute("fill", "none");
  garis.setAttribute("stroke", "#0F766E");
  garis.setAttribute("stroke-width", "2.5");
  svg.appendChild(garis);
  baris.forEach((b, i) => {
    const lingkaran = document.createElementNS(svg.namespaceURI, "circle");
    lingkaran.setAttribute("cx", x(i)); lingkaran.setAttribute("cy", y(b.nilai_buku));
    lingkaran.setAttribute("r", "3.5"); lingkaran.setAttribute("fill", "#0F766E");
    svg.appendChild(lingkaran);
    if (baris.length <= 12 || i % Math.ceil(baris.length / 12) === 0 || i === baris.length - 1) {
      const label = document.createElementNS(svg.namespaceURI, "text");
      label.setAttribute("x", x(i)); label.setAttribute("y", tinggi - 8);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-size", "12"); label.setAttribute("fill", "#475569");
      label.textContent = b.tahun;
      svg.appendChild(label);
    }
  });
  return svg;
}

function tampilkan(hasil) {
  hasilBox.replaceChildren();
  const ringkasan = elemen("dl"); ringkasan.className = "summary";
  [["Total beban penyusutan", hasil.total_beban],
   ["Nilai buku akhir", hasil.nilai_buku_akhir],
   ["Umur manfaat", null]].forEach(([label, nilai]) => {
    const kotak = elemen("div");
    kotak.appendChild(elemen("dt", label));
    kotak.appendChild(elemen("dd", nilai === null
      ? hasil.umur_manfaat + " tahun"
      : "Rp" + rupiah.format(nilai)));
    ringkasan.appendChild(kotak);
  });
  hasilBox.appendChild(ringkasan);

  const bungkus = elemen("div"); bungkus.className = "table-wrap";
  const tabel = elemen("table");
  tabel.appendChild(elemen("caption",
    "Per tahun, dalam rupiah"));
  const kepala = elemen("thead"); const barisKepala = elemen("tr");
  ["Tahun", "Beban", "Akumulasi", "Nilai buku"].forEach((t) => {
    const th = elemen("th", t); th.scope = "col"; barisKepala.appendChild(th);
  });
  kepala.appendChild(barisKepala); tabel.appendChild(kepala);
  const badan = elemen("tbody");
  hasil.baris.forEach((b) => {
    const tr = elemen("tr");
    [String(b.tahun), rupiah.format(b.beban), rupiah.format(b.akumulasi),
     rupiah.format(b.nilai_buku)].forEach((t) => tr.appendChild(elemen("td", t)));
    badan.appendChild(tr);
  });
  tabel.appendChild(badan);
  const kaki = elemen("tfoot"); const barisKaki = elemen("tr");
  ["Total", rupiah.format(hasil.total_beban), "", ""]
    .forEach((t) => barisKaki.appendChild(elemen("td", t)));
  kaki.appendChild(barisKaki); tabel.appendChild(kaki);
  bungkus.appendChild(tabel);
  hasilBox.appendChild(bungkus);

  const figur = elemen("figure");
  figur.appendChild(elemen("figcaption", "Nilai buku dari tahun ke tahun"));
  figur.appendChild(gambarGrafik(hasil.baris, hasil.harga_perolehan));
  hasilBox.appendChild(figur);
}

document.getElementById("formulir").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!hitungJson) return;
  const harga = bacaAngka("harga", "Isi harga perolehan dengan angka.");
  const residu = bacaAngka("residu", "Isi nilai residu dengan angka, boleh nol.");
  const umur = bacaAngka("umur", "Isi umur manfaat dalam tahun.");
  const tahun = bacaAngka("tahun", "Isi tahun mulai, misalnya 2026.");
  if ([harga, residu, umur, tahun].includes(null)) return;
  const metode = document.getElementById("metode").value;
  const bulan = Number(document.getElementById("bulan").value);
  const keluaran = JSON.parse(hitungJson(harga, residu, umur, metode, tahun, bulan));
  if (!keluaran.ok) {
    setStatus(keluaran.pesan, "error");
    return;
  }
  statusBox.style.display = "none";
  namaAsetTerakhir = document.getElementById("nama").value.trim();
  document.getElementById("judul-hasil").textContent = namaAsetTerakhir
    ? "Penyusutan " + namaAsetTerakhir
    : "Penyusutan aset";
  hasilTerakhir = keluaran.hasil;
  tampilkan(hasilTerakhir);
  unduhBtn.disabled = false;
});

unduhBtn.addEventListener("click", () => {
  if (!hasilTerakhir) return;
  const barisCsv = ["tahun,beban_penyusutan,akumulasi_penyusutan,nilai_buku"];
  hasilTerakhir.baris.forEach((b) => barisCsv.push(
    [b.tahun, b.beban, b.akumulasi, b.nilai_buku].join(",")));
  const blob = new Blob([barisCsv.join("\n") + "\n"], { type: "text/csv" });
  const tautan = document.createElement("a");
  tautan.href = URL.createObjectURL(blob);
  const slugNama = namaAsetTerakhir.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  tautan.download = "penyusutan-" + (slugNama || "aset") + ".csv";
  tautan.click();
  URL.revokeObjectURL(tautan.href);
});
