# Undangan Akikah Digital — Emir Zayyan Antarazka

Website 2 halaman (HTML, CSS, JavaScript murni, tanpa build):

- `index.html` — sampul undangan (foto bayi + tombol "Buka Undangan")
- `undangan.html` — isi undangan (hitung mundur, info acara, Google Maps, Google Calendar, doa, penutup, WhatsApp)
- `css/style.css`, `js/app.js`, `js/config.js`

## 1. Isi data acara

Buka `js/config.js`, lalu ganti:

- `waktuTeks` — teks waktu acara, mis. `"09.00 WIB – selesai"`
- `waktuMulai` / `waktuSelesai` — jam 24 jam (`"09:00"`, `"12:00"`) untuk hitung mundur dan Google Calendar. Jika dikosongkan, kalender menjadi acara sehari penuh.
- `alamat` — alamat lengkap acara
- `orangTua` — nama orang tua bayi
- `adminPin` — **ganti PIN bawaan** (`emir2026`)

Tautan Google Maps sudah diisi: https://maps.app.goo.gl/7miJ5mLNxEkdpWcE7

## 2. Foto bayi yang tersimpan online (Supabase, gratis)

Agar foto yang diunggah bisa dilihat semua tamu, foto perlu disimpan di layanan cloud. Website ini memakai Supabase Storage.

1. Daftar di https://supabase.com, buat project baru.
2. Buka **SQL Editor**, jalankan:

```sql
insert into storage.buckets (id, name, public)
values ('undangan', 'undangan', true)
on conflict (id) do nothing;

create policy "baca foto undangan" on storage.objects
  for select using (bucket_id = 'undangan');

create policy "unggah foto undangan" on storage.objects
  for insert to anon
  with check (bucket_id = 'undangan' and name = 'foto-bayi.jpg');

create policy "ganti foto undangan" on storage.objects
  for update to anon
  using (bucket_id = 'undangan' and name = 'foto-bayi.jpg')
  with check (bucket_id = 'undangan' and name = 'foto-bayi.jpg');
```

3. Di **Project Settings → API**, salin **Project URL** dan **anon public key** ke `js/config.js` (bagian `supabase.url` dan `supabase.anonKey`).

### Cara mengunggah / mengganti foto

Buka `https://alamat-websitemu/index.html?admin=1`, tekan **Ganti Foto**, masukkan PIN, pilih foto. Foto otomatis diperkecil lalu disimpan online; semua tamu akan melihatnya.

**Catatan keamanan:** PIN hanya pembatas ringan karena berjalan di browser. Aturan database di atas membatasi penulisan hanya ke satu berkas (`foto-bayi.jpg`), jadi risikonya paling buruk foto itu diganti orang lain. Jika foto berubah tanpa sepengetahuanmu, unggah ulang, atau ganti `anonKey`.

Tanpa pengaturan Supabase, foto hanya tersimpan di perangkat yang dipakai mengunggah (untuk uji coba).

## 3. Pasang online (satu tautan untuk dibagikan)

Pilih salah satu, semuanya gratis:

- **Netlify Drop** — buka https://app.netlify.com/drop, seret seluruh folder ini.
- **Cloudflare Pages** atau **GitHub Pages** — unggah folder ini.

Bagikan tautan ke `index.html` (tombol WhatsApp di halaman 2 sudah otomatis memakai tautan ini).

## 4. Musik latar Maher Zain

Pemutar musik (tombol "Musik" di pojok kanan bawah) sudah terpasang di kedua halaman. Lagu diatur di `js/config.js` bagian `musik`:

- **YouTube:** tempel tautan video resmi Maher Zain (atau ID 11 karakternya) pada `youtube`. Contoh: `youtube: "https://www.youtube.com/watch?v=XXXXXXXXXXX"`.
- **MP3 sendiri:** taruh berkas di folder `musik/` lalu isi `file: "musik/nama.mp3"`. Hanya pakai berkas yang kamu berhak pakai.

Lagu diputar berurutan dan berulang. Browser sering memblokir musik otomatis; musik dimulai saat tamu menekan "Buka Undangan" atau tombol Musik, dan jika terblokir di halaman kedua, tamu cukup menekan tombol Musik.

## Catatan

- Font (Cormorant Garamond & Jost) dimuat dari Google Fonts; jika offline, otomatis memakai font cadangan.
- Animasi dimatikan otomatis untuk perangkat yang mengaktifkan "kurangi gerakan".
