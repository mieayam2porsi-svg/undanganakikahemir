/* Pemutar musik latar: lagu dari YouTube (tautan/ID) atau berkas mp3 lokal.
   Daftar lagu diatur di js/config.js (UNDANGAN.musik). */
(function () {
  'use strict';
  var C = window.UNDANGAN || {};

  function ytId(s) {
    if (!s) return null;
    s = String(s).trim();
    if (/^[\w-]{11}$/.test(s)) return s;
    var m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
    return m ? m[1] : null;
  }
  var list = (C.musik || []).filter(function (m) { return m && (m.file || ytId(m.youtube)); });
  if (!list.length) return;

  var store = window.sessionStorage;
  var get = function (k) { try { return store.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { store.setItem(k, v); } catch (e) {} };

  var idx = Math.min(parseInt(get('mz-idx') || '0', 10) || 0, list.length - 1);
  var want = get('mz-on') === '1';
  var audio = null, yt = null, ytReady = false, playing = false;

  /* Tombol mengambang */
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'music';
  btn.innerHTML =
    '<span class="bars" aria-hidden="true"><i></i><i></i><i></i></span>' +
    '<span class="lbl">Musik</span>';
  document.body.appendChild(btn);
  var holder = document.createElement('div');
  holder.id = 'ytHolder';
  holder.setAttribute('aria-hidden', 'true');
  document.body.appendChild(holder);

  function ui(on) {
    playing = on;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Jeda musik' : 'Putar musik');
    btn.title = on ? 'Jeda musik: ' + list[idx].judul : 'Putar musik';
  }
  ui(false);

  function cur() { return list[idx]; }

  function stopAll() {
    if (audio) audio.pause();
    if (yt && ytReady) { try { yt.pauseVideo(); } catch (e) {} }
  }

  function startFile() {
    if (!audio) {
      audio = new Audio();
      audio.preload = 'auto';
      audio.addEventListener('ended', next);
      audio.addEventListener('error', function () { if (list.length > 1) next(); else ui(false); });
    }
    var src = cur().file;
    if (audio.getAttribute('data-src') !== src) {
      audio.src = src; audio.setAttribute('data-src', src);
      var t = parseFloat(get('mz-t') || '0');
      if (t > 0 && get('mz-i2') === String(idx)) {
        audio.addEventListener('loadedmetadata', function once() {
          audio.removeEventListener('loadedmetadata', once);
          try { audio.currentTime = t; } catch (e) {}
        });
      }
    }
    var p = audio.play();
    if (p && p.then) p.then(function () { ui(true); }, function () { ui(false); });
    else ui(true);
  }

  function loadYT(cb) {
    if (yt) { cb(); return; }
    window.onYouTubeIframeAPIReady = function () {
      yt = new YT.Player('ytHolder', {
        width: '200', height: '200',
        videoId: ytId(cur().youtube),
        playerVars: { playsinline: 1, controls: 0, rel: 0, origin: location.origin },
        events: {
          onReady: function () { ytReady = true; cb(); },
          onStateChange: function (e) {
            if (e.data === 1) ui(true);
            else if (e.data === 2) ui(false);
            else if (e.data === 0) next();
          },
          onError: function () { if (list.length > 1) next(); else ui(false); }
        }
      });
    };
    if (window.YT && window.YT.Player) { window.onYouTubeIframeAPIReady(); return; }
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  }

  function play() {
    want = true; set('mz-on', '1');
    if (cur().file) {
      if (yt && ytReady) { try { yt.pauseVideo(); } catch (e) {} }
      startFile();
    } else {
      if (audio) audio.pause();
      loadYT(function () {
        var id = ytId(cur().youtube);
        var data = yt.getVideoData ? yt.getVideoData() : {};
        if (data.video_id !== id) yt.loadVideoById(id); else yt.playVideo();
      });
    }
  }
  function pause() { want = false; set('mz-on', '0'); stopAll(); ui(false); }
  function next() {
    idx = (idx + 1) % list.length; set('mz-idx', String(idx)); set('mz-t', '0');
    stopAll(); play();
  }

  btn.addEventListener('click', function () { playing ? pause() : play(); });

  // Tombol "Buka Undangan": dianggap izin memutar musik (klik pengguna)
  document.querySelectorAll('a[href="undangan.html"]').forEach(function (a) {
    a.addEventListener('click', function () { if (!playing) play(); });
  });

  // Simpan posisi lagu mp3 saat pindah halaman
  window.addEventListener('pagehide', function () {
    if (audio && !audio.paused) { set('mz-t', String(audio.currentTime)); set('mz-i2', String(idx)); }
  });

  // Lanjutkan otomatis jika sebelumnya sudah diputar (browser bisa memblokir; tombol tetap tersedia)
  if (want) {
    if (cur().file) startFile(); else play();
  }
})();
