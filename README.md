# Mahjong Solitaire

Game mahjong solitaire berbasis web yang bisa dimainkan di desktop maupun ponsel. Pilih pasangan tile yang cocok untuk membersihkan papan.

## Cara bermain

- Pilih tile yang bebas: tile tidak tertutup tile lain dan setidaknya satu sisi (kiri atau kanan) terbuka.
- Pilih dua tile dari kelompok yang sama untuk menghapusnya. Bunga cocok dengan bunga lain, dan musim cocok dengan musim lain.
- Jika belum ada pasangan, tile yang dipilih masuk ke holding rack. Tile di rack tidak lagi menghalangi papan.
- Rack menampung maksimal empat tile. Jika penuh tanpa pasangan, gunakan **Undo** atau **Shuffle**, atau mulai permainan baru.
- Pilih tile di rack lalu tekan **Return tile** untuk mengembalikannya ke papan.
- Bersihkan semua tile untuk menang.

## Kontrol

| Aksi | Tombol |
| --- | --- |
| Jeda / buka menu | `P` |
| Batalkan pilihan | `Esc` |
| Permainan baru | `N` |
| Undo | `U` |
| Petunjuk | `H` |
| Shuffle | `S` |

Di layar sentuh, gunakan tombol pada layar. Menu **How to play** juga menjelaskan aturan permainan.

## Menjalankan secara lokal

Tidak perlu instalasi dependency atau proses build. Karena game memuat gambar tile dan font dari file lokal, jalankan server web statis dari direktori proyek, misalnya:

```sh
python3 -m http.server 8000
```

Lalu buka <http://localhost:8000> di browser.

## Penyimpanan

Progres permainan dan waktu terbaik disimpan di `localStorage` browser pada perangkat yang digunakan. Progres yang tersimpan dapat dilanjutkan dari menu utama.