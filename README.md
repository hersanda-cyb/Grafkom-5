# 🛕 Grafkom 5: NeRF & Augmented Reality

![Python](https://img.shields.io/badge/Python-3.10+-3776AB?logo=python&logoColor=white)
![NumPy](https://img.shields.io/badge/NeRF-NumPy%20saja-013243?logo=numpy&logoColor=white)
![AR](https://img.shields.io/badge/AR-iPhone%20%26%20web-ff8000)
![Tes](https://img.shields.io/badge/tes-67%2F67%20lolos-27ae60)

Dua sisi grafika masa kini: **mini-NeRF** yang menyusun bentuk 3D hanya dari foto, dan **aplikasi AR** yang menaruh candi di atas mejamu.

### 📱 [Buka aplikasinya](https://hersanda-cyb.github.io/Grafkom-5/)

| Scan dari HP | Jelajahi candinya | Mode kuis |
|:---:|:---:|:---:|
| <img src="docs/figures/qr_demo.png" width="200"> | <img src="ar_app/screenshots/m5_ar_infopanel_id.png" width="200"> | <img src="ar_app/screenshots/m5_ar_quizmode.png" width="200"> |

Di iPhone, buka lewat **Safari**, lalu ketuk tombol AR. Candi setinggi 45 cm akan muncul di ruanganmu. Ketuk titik `+` di layar untuk membaca arti tiap bagian, lengkap dengan sumbernya.

## 🧠 Mini-NeRF dari nol

```mermaid
flowchart LR
    A[8 foto dari sudut berbeda] --> B[Tembakkan sinar per piksel] --> C[Gabungkan warna sepanjang sinar]
    C --> D{Mirip fotonya?}
    D -- belum --> E[Perbaiki isi kotak 3D] --> C
    D -- sudah --> F[Gambar dari sudut baru]
```

Turunannya dihitung manual tanpa PyTorch, dan cocok dengan perhitungan numerik sampai selisih sekitar 10⁻¹¹.

### Berapa foto yang cukup?

| Dilatih dengan | PSNR rata-rata di 9 sudut baru |
|---|---|
| 2 foto berdekatan | 10,3 dB |
| **8 foto melingkar** | **13,9 dB** |
| Gambar putih polos, sebagai pembanding | 9,6 dB |

<img src="docs/figures/view_angles.png" width="620">

Model 2 foto hanya bagus di dekat foto yang pernah dilihatnya. Dari belakang, hasilnya lebih buruk daripada gambar putih polos, padahal nilai latihannya justru lebih tinggi. Jadi nilai latihan saja bisa menipu.

### Nilai awal juga menentukan

| Kepadatan awal (`sigma_raw`) | PSNR sudut baru |
|---|---|
| -5 | 9,7 dB, hampir tidak belajar |
| **-2** | **19,6 dB** |
| 0 | 14,4 dB |
| +2 | 11,2 dB |

## 🚀 Cara menjalankan

```bash
git clone https://github.com/hersanda-cyb/Grafkom-5.git
cd Grafkom-5
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

python tests.py                     # 67 tes
python fit_nerf_toy.py              # latih mini-NeRF
python experiment_view_angles.py    # 2 foto lawan 8 foto
python ar_app/serve.py              # aplikasi AR di http://localhost:8743
```

Panduan lengkap ada di [`PANDUAN_RUNNING.md`](PANDUAN_RUNNING.md).

## 📁 Isi repo

| File | Fungsi |
|---|---|
| `ray_generator.py`, `volume_render.py` | Sinar kamera dan penggabungan warna |
| `nerf_toy.py`, `fit_nerf_toy.py` | Mini-NeRF dan pelatihannya |
| `nerf_bug.py`, `experiment_*.py` | Eksperimen jumlah foto dan nilai awal |
| `ar_app/` | Aplikasi AR, model candi, dan pemeriksa otomatis |
| `docs/LAPORAN_MODUL5.md` | Laporan analisis A1 sampai A5 |
| `docs/catatan_teknis.md` | Catatan perbaikan dan tabel verifikasi rinci |

## Provenance

| Aset | Asal |
|---|---|
| `pusaka_model.obj` (180 segitiga) | Module 3, own work, tanpa model dari luar |
| `relief.ppm` (tekstur batu pasir) | Module 3, own work, dibuat dengan kode |
| `.glb` dan `.usdz` | Dibuat dari dua file di atas oleh `ar_app/make_model_glb.py` |
| Teks penjelasan candi | Ditulis untuk tugas ini, dengan 8 sumber, misalnya [Candi of Indonesia](https://en.wikipedia.org/wiki/Candi_of_Indonesia) dan [Dinas Kebudayaan DIY](https://budaya.jogjaprov.go.id/berita/detail/1754-sekilas-mengenal-candi-bagian-dan-pembuatannya) |
| `model-viewer` 3.5.0 | Google, lisensi Apache-2.0, dimuat dari CDN |

Daftar sumber lengkap ada di [catatan teknis](docs/catatan_teknis.md).

## ⚠️ Keterbatasan

- Foto untuk NeRF dibuat oleh kode, bukan foto asli, dan ukurannya hanya 20x16 piksel.
- AR sudah dicoba di iPhone, tetapi belum di HP Android.
- Titik `+` tidak muncul di dalam mode AR, karena aplikasi AR bawaan HP hanya menampilkan modelnya.
- Modelnya candi sederhana untuk belajar, bukan tiruan candi tertentu.

## 👤 Pembuat

**Hersanda Muhammad Alfarizi** · [@hersanda-cyb](https://github.com/hersanda-cyb)

Informatika, Universitas Muhammadiyah Surabaya · Grafika Komputer, semester 5

Dikembangkan dari kode referensi modul praktikum Grafika Komputer.
