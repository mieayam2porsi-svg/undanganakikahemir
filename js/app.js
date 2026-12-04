(function () {
  'use strict';
  var C = window.UNDANGAN || {};
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 3600);
  }

  /* ---------- Isi teks dari config.js ---------- */
  document.querySelectorAll('[data-fill]').forEach(function (el) {
    var v = C[el.getAttribute('data-fill')];
    if (v) el.textContent = v;
  });
  document.querySelectorAll('[data-maps]').forEach(function (a) {
    if (C.mapsUrl) a.href = C.mapsUrl;
  });

  /* ---------- Transisi antarhalaman ---------- */
  document.querySelectorAll('a[data-nav]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(function () { location.href = a.href; }, 420);
    });
  });
  window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });

  /* ---------- Muncul perlahan saat digulir ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add('in'); });
    }
  }

  /* ---------- Waktu acara ---------- */
  function pad(n) { return String(n).padStart(2, '0'); }
  function startDate() {
    return new Date(C.tanggalISO + 'T' + (C.waktuMulai || '00:00') + ':00+07:00');
  }

  /* ---------- Hitung mundur ---------- */
  var cd = $('#count');
  if (cd) {
    var target = startDate();
    var note = $('#countNote');
    var tick = function () {
      var diff = target - new Date();
      if (diff <= 0) {
        cd.hidden = true;
        if (note) {
          note.hidden = false;
          note.textContent = 'Alhamdulillah, acara telah tiba. Mohon doa dan kehadirannya.';
        }
        return false;
      }
      var s = Math.floor(diff / 1000);
      $('#cdD').textContent = Math.floor(s / 86400);
      $('#cdH').textContent = pad(Math.floor(s % 86400 / 3600));
      $('#cdM').textContent = pad(Math.floor(s % 3600 / 60));
      $('#cdS').textContent = pad(s % 60);
      return true;
    };
    if (tick()) {
      var timer = setInterval(function () { if (!tick()) clearInterval(timer); }, 1000);
    }
  }

  /* ---------- Google Calendar ---------- */
  var cal = $('#calBtn');
  if (cal) {
    var day = C.tanggalISO.replace(/-/g, '');
    var dates;
    if (C.waktuMulai) {
      var st = startDate();
      var en = C.waktuSelesai
        ? new Date(C.tanggalISO + 'T' + C.waktuSelesai + ':00+07:00')
        : new Date(st.getTime() + 2 * 3600 * 1000);
      var fmt = function (d) {
        // tampilkan dalam WIB (UTC+7) tanpa bergantung zona perangkat
        var w = new Date(d.getTime() + 7 * 3600 * 1000);
        return w.getUTCFullYear() + pad(w.getUTCMonth() + 1) + pad(w.getUTCDate()) +
               'T' + pad(w.getUTCHours()) + pad(w.getUTCMinutes()) + '00';
      };
      dates = fmt(st) + '/' + fmt(en);
    } else {
      var nx = new Date(C.tanggalISO + 'T00:00:00+07:00');
      nx = new Date(nx.getTime() + 24 * 3600 * 1000 + 7 * 3600 * 1000);
      dates = day + '/' + nx.getUTCFullYear() + pad(nx.getUTCMonth() + 1) + pad(nx.getUTCDate());
    }
    var q = new URLSearchParams({
      action: 'TEMPLATE',
      text: 'Tasyakuran Akikah ' + C.namaBayi,
      dates: dates,
      ctz: 'Asia/Jakarta',
      details: 'Undangan tasyakuran akikah ' + C.namaBayi + '.\nLokasi di Google Maps: ' + C.mapsUrl,
      location: (C.alamat && C.alamat.charAt(0) !== '[') ? C.alamat : C.mapsUrl
    });
    cal.href = 'https://calendar.google.com/calendar/render?' + q.toString();
  }

  /* ---------- Bagikan via WhatsApp ---------- */
  var wa = $('#waBtn');
  if (wa) {
    wa.addEventListener('click', function () {
      var link = new URL('index.html', location.href).href;
      var text = "Assalamu'alaikum Warahmatullahi Wabarakatuh.\n\n" +
        'Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Bapak/Ibu/Saudara/i ' +
        'ke tasyakuran akikah putra kami, ' + C.namaBayi + ', Minggu, 6 Desember 2026.\n\n' +
        'Buka undangan:\n' + link;
      window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
    });
  }

  /* ---------- Foto bayi ---------- */
  var frame = $('#photoFrame'), img = $('#photoImg');
  if (frame && img) {
    var S = C.supabase || {};
    var online = !!(S.url && S.anonKey);
    var base = online ? S.url.replace(/\/$/, '') : '';
    var LOCAL = 'emir-foto-lokal';

    var show = function (src) {
      img.onload = function () { frame.classList.add('has-photo'); };
      img.onerror = function () { frame.classList.remove('has-photo'); img.removeAttribute('src'); };
      img.src = src;
    };
    var load = function () {
      if (online) {
        show(base + '/storage/v1/object/public/' + S.bucket + '/' + S.file + '?t=' + Math.floor(Date.now() / 20000));
      } else {
        try { var l = localStorage.getItem(LOCAL); if (l) show(l); } catch (e) {}
      }
    };
    load();

    // Mode pemilik: buka index.html?admin=1
    if (new URLSearchParams(location.search).has('admin')) {
      var bar = $('#adminBar'), pick = $('#pickBtn'), input = $('#fileInput'), note = $('#adminNote');
      bar.hidden = false;
      note.textContent = online
        ? 'Foto akan tersimpan online dan terlihat oleh semua tamu.'
        : 'Penyimpanan online belum diisi di js/config.js — foto hanya tersimpan di perangkat ini.';

      pick.addEventListener('click', function () {
        if (sessionStorage.getItem('emir-pin-ok') !== '1') {
          var pin = prompt('Masukkan PIN pemilik undangan:');
          if (pin === null) return;
          if (pin !== C.adminPin) { toast('PIN salah.'); return; }
          sessionStorage.setItem('emir-pin-ok', '1');
        }
        input.click();
      });

      input.addEventListener('change', async function () {
        var f = input.files && input.files[0];
        if (!f) return;
        try {
          pick.disabled = true;
          toast('Memproses foto…');
          var blob = await resize(f);
          if (online) {
            var res = await fetch(base + '/storage/v1/object/' + S.bucket + '/' + S.file, {
              method: 'POST',
              headers: {
                apikey: S.anonKey,
                Authorization: 'Bearer ' + S.anonKey,
                'Content-Type': 'image/jpeg',
                'x-upsert': 'true',
                'cache-control': 'max-age=60'
              },
              body: blob
            });
            if (!res.ok) throw new Error('Unggah gagal (' + res.status + ')');
            show(base + '/storage/v1/object/public/' + S.bucket + '/' + S.file + '?t=' + Date.now());
            toast('Foto berhasil disimpan online.');
          } else {
            var url = await toDataUrl(blob);
            try { localStorage.setItem(LOCAL, url); } catch (e) {}
            show(url);
            toast('Foto tersimpan di perangkat ini saja.');
          }
        } catch (err) {
          toast('Foto belum tersimpan. ' + (err && err.message ? err.message : 'Coba lagi.'));
        } finally {
          pick.disabled = false;
          input.value = '';
        }
      });
    }

    async function resize(file) {
      var bmp = await createImageBitmap(file);
      var max = 1200, r = Math.min(1, max / Math.max(bmp.width, bmp.height));
      var cv = document.createElement('canvas');
      cv.width = Math.round(bmp.width * r);
      cv.height = Math.round(bmp.height * r);
      cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
      return new Promise(function (ok, no) {
        cv.toBlob(function (b) { b ? ok(b) : no(new Error('Gagal memproses gambar.')); }, 'image/jpeg', 0.86);
      });
    }
    function toDataUrl(blob) {
      return new Promise(function (ok, no) {
        var fr = new FileReader();
        fr.onload = function () { ok(fr.result); };
        fr.onerror = function () { no(new Error('Gagal membaca foto.')); };
        fr.readAsDataURL(blob);
      });
    }
  }
})();
