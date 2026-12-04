/* ==========================================================
   PENGATURAN UNDANGAN — edit file ini saja untuk mengubah isi
   ========================================================== */
window.UNDANGAN = {
  namaBayi: "Emir Zayyan Antarazka",

  // Tanggal acara (format YYYY-MM-DD)
  tanggalISO: "2026-12-06",

  // Waktu acara. Teks yang tampil di undangan:
  waktuTeks: "[Isi waktu acara]",
  // Jam untuk hitung mundur & Google Calendar (format 24 jam "HH:MM", WIB).
  // Kosongkan jika belum ada: kalender jadi acara sehari penuh,
  // hitung mundur menuju pukul 00.00 WIB.
  waktuMulai: "",     // contoh: "09:00"
  waktuSelesai: "",   // contoh: "12:00" (kosong = mulai + 2 jam)

  alamat: "[Isi alamat lengkap acara]",
  mapsUrl: "https://maps.app.goo.gl/7miJ5mLNxEkdpWcE7",

  orangTua: "[Nama Ayah] & [Nama Ibu]",

  // Musik latar (Maher Zain). Isi tautan YouTube resmi, ATAU taruh berkas mp3
  // di folder musik/ lalu isi "file". Entri kosong dilewati.
  musik: [
    { judul: "Rabbee Yebarik", youtube: "" },       // tempel tautan YouTube di sini
    { judul: "Thank You Allah", youtube: "" },
    { judul: "Barakallah (Baraka Allahu Lakuma)", youtube: "" },
    { judul: "Insha Allah", youtube: "" }
    // contoh mp3: { judul: "Judul", file: "musik/judul.mp3" }
  ],

  // PIN untuk membuka tombol ganti foto (buka sampul dengan ?admin=1)
  adminPin: "emir2026",

  // Penyimpanan foto online (Supabase Storage). Lihat README.md.
  supabase: {
    url: "",        // contoh: "https://abcdxyz.supabase.co"
    anonKey: "",    // anon public key dari Supabase
    bucket: "undangan",
    file: "foto-bayi.jpg"
  }
};
