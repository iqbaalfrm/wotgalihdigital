(function () {
 'use strict';

 function ready(fn) {
  if (document.readyState !== 'loading') { fn(); return; }
  document.addEventListener('DOMContentLoaded', fn);
 }

 function each(list, fn) { Array.prototype.forEach.call(list || [], fn); }
 function trim(value) { return String(value == null ? '' : value).replace(/^\s+|\s+$/g, ''); }

 function toast(message) {
  var el = document.createElement('div');
  el.className = 'sw-toast';
  el.setAttribute('role', 'status');
  el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  var text = document.createElement('span');
  text.textContent = message;
  el.appendChild(text);
  document.body.appendChild(el);
  window.setTimeout(function () { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; }, 2800);
  window.setTimeout(function () { if (el.parentNode) { el.parentNode.removeChild(el); } }, 3150);
 }

 function initList() {
  var list = document.getElementById('sw-list');
  if (!list || list.getAttribute('data-sw-ready') === '1') { return; }
  list.setAttribute('data-sw-ready', '1');

  var buttons = document.querySelectorAll('[data-sw-filter]');
  var search = document.getElementById('sw-search');
  var items = list.querySelectorAll('.sw-topic');
  var count = document.getElementById('sw-visible-count');
  var empty = document.getElementById('sw-empty');
  var filter = 'semua';
  var query = '';
  var timer = null;

  function apply() {
   var shown = 0;
   each(items, function (item) {
    var status = item.getAttribute('data-status') || '';
    var haystack = item.getAttribute('data-search') || '';
    var statusOk = filter === 'semua' || status === filter;
    var queryOk = query === '' || haystack.indexOf(query) !== -1;
    var visible = statusOk && queryOk;
    item.hidden = !visible;
    if (visible) { shown++; }
   });
   if (count) { count.textContent = String(shown); }
   if (list) { list.hidden = shown === 0; }
   if (empty) { empty.hidden = shown !== 0; }
  }

  each(buttons, function (button) {
   button.addEventListener('click', function () {
    filter = button.getAttribute('data-sw-filter') || 'semua';
    each(buttons, function (other) { other.setAttribute('aria-pressed', other === button ? 'true' : 'false'); });
    apply();
   });
  });

  if (search) {
   search.addEventListener('input', function () {
    var value = search.value;
    window.clearTimeout(timer);
    timer = window.setTimeout(function () {
     query = trim(value).toLowerCase();
     apply();
    }, 120);
   });
  }

  apply();
 }

 function initDetail() {
  var root = document.getElementById('suara-warga-detail');
  if (!root || root.getAttribute('data-sw-ready') === '1') { return; }
  root.setAttribute('data-sw-ready', '1');

  var form = document.getElementById('sw-form');
  var saved = document.getElementById('sw-saved');
  var own = document.getElementById('sw-own');
  var submit = document.getElementById('sw-submit');
  var statusLine = document.getElementById('sw-form-status');
  var fields = ['sw-usulan', 'sw-alasan', 'sw-kekhawatiran'];
  var limits = { 'sw-usulan': 1200, 'sw-alasan': 800, 'sw-kekhawatiran': 500 };
  var preview = root.getAttribute('data-preview') === '1';
  var active = root.getAttribute('data-active') === '1';
  var topicId = root.getAttribute('data-topic-id') || '';
  var endpoint = root.getAttribute('data-endpoint') || '';
  var deleteEndpoint = root.getAttribute('data-delete-endpoint') || '';
  var token = root.getAttribute('data-token') || '';
  var draftKey = 'sw-draft-' + topicId;
  var lastSaved = null;

  function field(id) { return document.getElementById(id); }
  function valueOf(id) { var el = field(id); return el ? trim(el.value) : ''; }
  function rawOf(id) { var el = field(id); return el ? el.value : ''; }

  function setError(id, message) {
   var box = document.querySelector('[data-sw-error="' + id + '"]');
   var input = field(id);
   if (box) { box.textContent = message || ''; }
   if (input) {
    if (message) { input.setAttribute('aria-invalid', 'true'); }
    else { input.removeAttribute('aria-invalid'); }
   }
  }

  function updateCounter(id) {
   var counter = document.querySelector('[data-sw-counter="' + id + '"]');
   if (!counter) { return; }
   var length = rawOf(id).length;
   counter.textContent = length + '/' + limits[id];
   counter.className = 'sw-counter' + (length >= limits[id] * 0.9 ? ' is-near' : '');
  }

  function validate() {
   var ok = true;
   var first = null;
   var usulan = valueOf('sw-usulan');
   var alasan = valueOf('sw-alasan');
   var khawatir = valueOf('sw-kekhawatiran');

   setError('sw-usulan', '');
   setError('sw-alasan', '');
   setError('sw-kekhawatiran', '');

   if (usulan.length < 40) {
    setError('sw-usulan', 'Tuliskan usulan minimal 40 karakter agar dapat dianalisis dengan baik.');
    ok = false; first = first || field('sw-usulan');
   } else if (usulan.length > 1200) {
    setError('sw-usulan', 'Usulan maksimal 1.200 karakter.');
    ok = false; first = first || field('sw-usulan');
   }

   if (alasan.length < 20) {
    setError('sw-alasan', 'Sampaikan alasan minimal 20 karakter.');
    ok = false; first = first || field('sw-alasan');
   } else if (alasan.length > 800) {
    setError('sw-alasan', 'Alasan maksimal 800 karakter.');
    ok = false; first = first || field('sw-alasan');
   }

   if (khawatir.length > 500) {
    setError('sw-kekhawatiran', 'Catatan tambahan maksimal 500 karakter.');
    ok = false; first = first || field('sw-kekhawatiran');
   }

   if (first) { first.focus(); }
   return ok;
  }

  function paintSaved(source, when) {
   if (!saved) { return; }
   var usulan = source.usulan || '';
   var alasan = source.alasan || '';
   var khawatir = source.kekhawatiran || '';
   var target = {
    'sw-saved-usulan': usulan,
    'sw-saved-alasan': alasan,
    'sw-saved-kekhawatiran': khawatir,
    'sw-saved-time': when || 'Baru saja'
   };
   Object.keys(target).forEach(function (id) {
    var node = document.getElementById(id);
    if (node) { node.textContent = target[id]; }
   });
   var wrap = document.getElementById('sw-saved-kekhawatiran-wrap');
   if (wrap) { wrap.hidden = khawatir === ''; }
   lastSaved = { usulan: usulan, alasan: alasan, kekhawatiran: khawatir };
   saved.setAttribute('data-sw-filled', '1');
  }

  function paintPeserta(total) {
   if (typeof total !== 'number') { return; }
   var formatted = new Intl.NumberFormat('id-ID').format(total);
   each(document.querySelectorAll('.sw-dmeta .sw-num, .sw-status-row .sw-num'), function (node) {
    node.textContent = formatted;
   });
  }

  function clearForm() {
   each(fields, function (id) {
    var el = field(id);
    if (el) { el.value = ''; el.removeAttribute('aria-invalid'); }
    setError(id, '');
    updateCounter(id);
   });
  }

  function showForm() {
   if (!form) { return; }
   if (saved) { saved.hidden = true; }
   if (own) { own.hidden = true; }
   if (lastSaved) {
    var usulanValue = field('sw-usulan');
    var alasanValue = field('sw-alasan');
    var khawatirValue = field('sw-kekhawatiran');
    if (usulanValue) { usulanValue.value = lastSaved.usulan || ''; }
    if (alasanValue) { alasanValue.value = lastSaved.alasan || ''; }
    if (khawatirValue) { khawatirValue.value = lastSaved.kekhawatiran || ''; }
   }
   form.hidden = false;
   var cancel = form.querySelector('[data-sw-cancel]');
   if (cancel) { cancel.hidden = false; }
   if (statusLine) { statusLine.textContent = ''; }
   updateCounter('sw-usulan');
   updateCounter('sw-alasan');
   updateCounter('sw-kekhawatiran');
   var usulan = field('sw-usulan');
   if (usulan) { usulan.focus(); }
  }

  function showSaved() {
   if (!form) { return; }
   form.hidden = true;
   if (own) { own.hidden = true; }
   if (saved) { saved.hidden = false; }
  }

  function showOwnOrForm() {
   if (!form) { return; }
   form.hidden = true;
   if (saved && saved.getAttribute('data-sw-filled') === '1') { saved.hidden = false; return; }
   if (own) { own.hidden = false; }
  }

  each(fields, function (id) {
   var el = field(id);
   if (!el) { return; }
   updateCounter(id);
   el.addEventListener('input', function () {
    updateCounter(id);
    setError(id, '');
    if (!form || form.hidden) { return; }
    try {
     window.localStorage.setItem(draftKey, JSON.stringify({
      usulan: rawOf('sw-usulan'),
      alasan: rawOf('sw-alasan'),
      kekhawatiran: rawOf('sw-kekhawatiran')
     }));
     var note = document.getElementById('sw-draft-note');
     if (note) {
      note.hidden = false;
      window.clearTimeout(note.__swTimer);
      note.__swTimer = window.setTimeout(function () { note.hidden = true; }, 2200);
     }
    } catch (err) { /* penyimpanan lokal tidak tersedia */ }
   });
  });

  if (form) {
   var restored = false;
   if (!own && field('sw-usulan') && trim(field('sw-usulan').value) === '') {
    try {
     var raw = window.localStorage.getItem(draftKey);
     if (raw) {
      var draft = JSON.parse(raw);
      if (draft && (trim(draft.usulan) !== '' || trim(draft.alasan) !== '')) {
       field('sw-usulan').value = draft.usulan || '';
       field('sw-alasan').value = draft.alasan || '';
       field('sw-kekhawatiran').value = draft.kekhawatiran || '';
       restored = true;
      }
     }
    } catch (err) { /* draft rusak, abaikan */ }
   }
   if (restored) {
    updateCounter('sw-usulan');
    updateCounter('sw-alasan');
    updateCounter('sw-kekhawatiran');
    toast('Draf tanggapan Anda dipulihkan.');
   }
  }

  each(document.querySelectorAll('[data-sw-edit]'), function (button) {
   button.addEventListener('click', showForm);
  });
  each(document.querySelectorAll('[data-sw-cancel]'), function (button) {
   button.addEventListener('click', showOwnOrForm);
  });

  if (form) {
   form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (statusLine) { statusLine.textContent = ''; }
    if (!active) {
     if (statusLine) { statusLine.textContent = 'Konsultasi ini sudah ditutup, tanggapan tidak dapat dikirim.'; }
     return;
    }
    if (!validate()) { return; }

    var payload = {
     topik_id: topicId,
     usulan: valueOf('sw-usulan'),
     alasan: valueOf('sw-alasan'),
     kekhawatiran: valueOf('sw-kekhawatiran'),
     token: token
    };

    if (submit) {
     submit.disabled = true;
     submit.setAttribute('data-label', submit.textContent);
     submit.textContent = 'Mengirim…';
    }

    function finish(result) {
     if (result && result.token) { token = result.token; }
     paintSaved(payload, (result && result.updated_label) ? result.updated_label : 'Baru saja');
     clearForm();
     showSaved();
     if (result && typeof result.peserta === 'number') { paintPeserta(result.peserta); }
     toast(preview ? 'Pratinjau: tanggapan tercatat (data contoh).' : 'Tanggapan Anda sudah tercatat.');
     try { window.localStorage.removeItem(draftKey); } catch (err) { /* abaikan */ }
     if (saved && saved.scrollIntoView) { saved.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }

    function release() {
     if (submit) {
      submit.disabled = false;
      submit.textContent = submit.getAttribute('data-label') || 'Kirim tanggapan';
     }
    }

    if (preview) {
     window.setTimeout(function () { finish({ updated_label: 'Baru saja' }); release(); }, 700);
     return;
    }

    window.fetch(endpoint, {
     method: 'POST',
     credentials: 'same-origin',
     headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' },
     body: JSON.stringify(payload)
    }).then(function (response) {
     return response.json().then(function (body) { return { ok: response.ok, body: body }; }).catch(function () {
      throw new Error('Respons server tidak valid.');
     });
    }).then(function (result) {
     var body = result.body || {};
     if (body.status === 'success') { finish(body); return; }
     if (body.status === 'login_required' && body.login_url) { window.location.href = body.login_url; return; }
     throw new Error(body.message || 'Tanggapan belum dapat dikirim. Silakan coba lagi.');
    }).catch(function (error) {
     if (statusLine) { statusLine.textContent = error && error.message ? error.message : 'Tanggapan belum dapat dikirim. Periksa koneksi Anda.'; }
    }).then(release, release);
   });
  }

  function resetAfterDelete(total) {
   lastSaved = null;
   clearForm();
   try { window.localStorage.removeItem(draftKey); } catch (err) { /* abaikan */ }
   if (saved) { saved.hidden = true; saved.removeAttribute('data-sw-filled'); }
   if (own) { own.hidden = true; }
   if (form) {
    form.hidden = false;
    var cancel = form.querySelector('[data-sw-cancel]');
    if (cancel) { cancel.hidden = true; }
    var usulan = field('sw-usulan');
    if (usulan) { usulan.focus(); }
   }
   if (statusLine) { statusLine.textContent = ''; }
   if (typeof total === 'number') { paintPeserta(total); }
  }

  function deleteAnswer(button) {
   if (!active) {
    if (statusLine) { statusLine.textContent = 'Konsultasi ini sudah ditutup, tanggapan tidak dapat dihapus.'; }
    return;
   }
   if (!window.confirm('Hapus tanggapan Anda? Tindakan ini tidak dapat dibatalkan.')) { return; }
   var label = button.innerHTML;
   button.disabled = true;
   button.textContent = 'Menghapus…';
   function done(result) {
    if (result && result.token) { token = result.token; }
    resetAfterDelete(result && typeof result.peserta === 'number' ? result.peserta : undefined);
    toast(preview ? 'Pratinjau: tanggapan dihapus (data contoh).' : 'Tanggapan Anda telah dihapus.');
   }
   function release() {
    button.disabled = false;
    button.innerHTML = label;
   }
   if (preview) {
    window.setTimeout(function () { done({}); release(); }, 500);
    return;
   }
   var url = deleteEndpoint || endpoint.replace(/\/kirim\/?$/, '/hapus');
   if (!url) { release(); toast('Endpoint hapus tidak tersedia.'); return; }
   window.fetch(url, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'application/json' },
    body: JSON.stringify({ topik_id: topicId, token: token })
   }).then(function (response) {
    return response.json().then(function (body) { return { ok: response.ok, body: body }; }).catch(function () {
     throw new Error('Respons server tidak valid.');
    });
   }).then(function (result) {
    var body = result.body || {};
    if (body.status === 'success') { done(body); return; }
    if (body.status === 'login_required' && body.login_url) { window.location.href = body.login_url; return; }
    throw new Error(body.message || 'Tanggapan belum dapat dihapus. Silakan coba lagi.');
   }).catch(function (error) {
    toast(error && error.message ? error.message : 'Tanggapan belum dapat dihapus.');
   }).then(release, release);
  }

  each(document.querySelectorAll('[data-sw-delete]'), function (button) {
   button.addEventListener('click', function () { deleteAnswer(button); });
  });

  // Hitung waktu tersisa tanpa membebani halaman.
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function remaining(iso) {
   var end = Date.parse(iso);
   if (isNaN(end)) { return ''; }
   var diff = end - Date.now();
   if (diff <= 0) { return ''; }
   var days = Math.floor(diff / 86400000);
   var hours = Math.floor((diff % 86400000) / 3600000);
   var minutes = Math.floor((diff % 3600000) / 60000);
   if (days > 0) { return days + ' hari ' + pad(hours) + ' jam'; }
   if (hours > 0) { return hours + ' jam ' + pad(minutes) + ' menit'; }
   return minutes + ' menit';
  }
  function tick() {
   each(document.querySelectorAll('#sw-countdown, #sw-open-countdown'), function (node) {
    var iso = node.getAttribute('data-deadline');
    var text = remaining(iso);
    if (!text) {
     node.textContent = node.id === 'sw-open-countdown' ? 'Konsultasi sudah dibuka' : 'Konsultasi berakhir';
     return;
    }
    node.textContent = node.id === 'sw-open-countdown' ? 'Dibuka dalam ' + text : text;
   });
  }
  tick();
  window.setInterval(tick, 60000);

  // Animasi distribusi saat masuk layar.
  var results = document.querySelector('.sw-results');
  if (results) {
   if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
     entries.forEach(function (entry) {
      if (entry.isIntersecting) {
       root.classList.add('is-in');
       observer.disconnect();
      }
     });
    }, { threshold: 0.18 });
    observer.observe(results);
   } else {
    root.classList.add('is-in');
   }
  }
 }

 ready(function () {
  initList();
  initDetail();
 });
})();
