(function () {
    'use strict';

    var root = document.getElementById('survei-kepuasan');
    if (!root) { return; }

    var form = document.getElementById('sv-form');
    var fieldset = document.getElementById('sv-fieldset');
    var progressCount = document.getElementById('sv-progress-count');
    var progressBar = document.getElementById('sv-progress-bar');
    var progressBox = document.getElementById('sv-progress');
    var saran = document.getElementById('sv-saran');
    var saranCounter = document.getElementById('sv-saran-counter');
    var anon = document.getElementById('sv-anonim');
    var submitBtn = document.getElementById('sv-submit');
    var statusBox = document.getElementById('sv-status');
    var savedBox = document.getElementById('sv-saved');
    var pesertaBox = document.getElementById('sv-peserta');

    var endpoint = root.getAttribute('data-endpoint') || '';
    var deleteEndpoint = root.getAttribute('data-delete-endpoint') || '';
    var formId = parseInt(root.getAttribute('data-form-id'), 10) || 0;
    var token = root.getAttribute('data-token') || '';
    var loggedIn = root.getAttribute('data-logged-in') === '1';
    var active = root.getAttribute('data-active') === '1';
    var totalQuestions = parseInt(root.getAttribute('data-total-questions'), 10) || 0;
    var storageKey = root.getAttribute('data-storage-key') || ('demil-survei-' + formId);

    function all(selector, scope) {
        return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
    }

    function setStatus(message, tone) {
        if (!statusBox) { return; }
        statusBox.textContent = message || '';
        statusBox.style.color = tone === 'ok' ? '#1c7a4b' : (tone === 'warn' ? '#8c5a12' : '#b23a43');
    }

    function answeredQuestionIds() {
        var ids = {};
        if (!form) { return ids; }
        all('input[type="radio"]:checked', form).forEach(function (input) {
            ids[input.getAttribute('data-question')] = input.value;
        });
        return ids;
    }

    function updateProgress() {
        var answered = Object.keys(answeredQuestionIds()).length;
        if (progressCount) { progressCount.textContent = String(answered); }
        if (progressBar) {
            var pct = totalQuestions > 0 ? Math.round(answered * 100 / totalQuestions) : 0;
            progressBar.style.width = pct + '%';
        }
        if (progressBox) {
            progressBox.classList.toggle('is-done', totalQuestions > 0 && answered >= totalQuestions);
        }
        saveDraft();
    }

    function updateSaranCounter() {
        if (!saran || !saranCounter) { return; }
        var length = saran.value.length;
        saranCounter.textContent = length + '/2000';
        saranCounter.classList.toggle('is-near', length > 1800);
    }

    function clearQuestionError(questionId) {
        var card = form ? form.querySelector('.sv-q[data-question="' + questionId + '"]') : null;
        if (!card) { return; }
        card.classList.remove('is-invalid');
        var error = card.querySelector('.sv-q-error');
        if (error) { error.textContent = ''; }
    }

    function validate() {
        if (!form) { return false; }
        var valid = true;
        var firstInvalid = null;
        all('.sv-q', form).forEach(function (card) {
            var questionId = card.getAttribute('data-question');
            var radios = all('input[type="radio"]', card);
            if (!radios.length) { return; }
            var required = radios[0].hasAttribute('required');
            var checked = radios.some(function (input) { return input.checked; });
            clearQuestionError(questionId);
            if (required && !checked) {
                valid = false;
                card.classList.add('is-invalid');
                var error = card.querySelector('.sv-q-error');
                if (error) { error.textContent = 'Pilih salah satu penilaian untuk pertanyaan ini.'; }
                if (!firstInvalid) { firstInvalid = card; }
            }
        });
        if (!valid && firstInvalid) {
            firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            var firstRadio = firstInvalid.querySelector('input[type="radio"]');
            if (firstRadio) { firstRadio.focus({ preventScroll: true }); }
        }
        return valid;
    }

    function collectAnswers() {
        var map = answeredQuestionIds();
        var answers = {};
        Object.keys(map).forEach(function (questionId) {
            answers[questionId] = parseInt(map[questionId], 10) || 0;
        });
        return answers;
    }

    function saveDraft() {
        if (!form || form.hasAttribute('hidden') || !active || !loggedIn) { return; }
        try {
            window.localStorage.setItem(storageKey, JSON.stringify({
                answers: collectAnswers(),
                saran: saran ? saran.value : '',
                anonymous: !!(anon && anon.checked)
            }));
        } catch (error) { /* penyimpanan lokal tidak wajib */ }
    }

    function restoreDraft() {
        if (!form || form.hasAttribute('hidden') || !active || !loggedIn) { return; }
        try {
            var raw = window.localStorage.getItem(storageKey);
            if (!raw) { return; }
            var draft = JSON.parse(raw);
            if (!draft || typeof draft !== 'object') { return; }
            var answers = draft.answers || {};
            Object.keys(answers).forEach(function (questionId) {
                var input = form.querySelector('input[type="radio"][data-question="' + questionId + '"][value="' + answers[questionId] + '"]');
                if (input) { input.checked = true; }
            });
            if (saran && !saran.value && typeof draft.saran === 'string') { saran.value = draft.saran; }
            if (anon && typeof draft.anonymous === 'boolean') { anon.checked = draft.anonymous; }
        } catch (error) { /* abaikan draf rusak */ }
    }

    function clearDraft() {
        try { window.localStorage.removeItem(storageKey); } catch (error) { /* abaikan */ }
    }

    function postJson(url, payload) {
        return fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
            credentials: 'same-origin',
            body: JSON.stringify(payload)
        }).then(function (response) {
            return response.json().catch(function () { return { status: 'error', message: 'Respons tidak dapat dibaca.' }; })
                .then(function (body) { return { ok: response.ok, status: response.status, body: body }; });
        });
    }

    function setBusy(busy) {
        if (submitBtn) {
            submitBtn.disabled = !!busy;
            submitBtn.style.opacity = busy ? '.7' : '';
        }
    }

    function submitForm(event) {
        event.preventDefault();
        if (!loggedIn) { return; }
        if (!active) {
            setStatus('Periode survei sudah berakhir.', 'warn');
            return;
        }
        if (!validate()) {
            setStatus('Lengkapi semua pertanyaan wajib terlebih dahulu.', 'warn');
            return;
        }
        setBusy(true);
        setStatus('Mengirim isian...', 'ok');

        postJson(endpoint, {
            form_id: formId,
            token: token,
            answers: collectAnswers(),
            anonymous: !!(anon && anon.checked),
            saran: saran ? saran.value : ''
        }).then(function (result) {
            var body = result.body || {};
            if (body.status === 'success') {
                token = body.token || token;
                root.setAttribute('data-token', token);
                clearDraft();
                setStatus(body.message || 'Terima kasih. Isian Anda sudah tercatat.', 'ok');
                if (pesertaBox && typeof body.peserta !== 'undefined') {
                    pesertaBox.textContent = String(body.peserta);
                }
                window.setTimeout(function () { window.location.reload(); }, 700);
                return;
            }
            if (body.status === 'login_required' && body.login_url) {
                window.location.href = body.login_url;
                return;
            }
            setBusy(false);
            setStatus(body.message || 'Isian belum dapat dikirim.', 'error');
            if (body.field) {
                var card = form.querySelector('.sv-q[data-question="' + body.field + '"]');
                if (card) {
                    card.classList.add('is-invalid');
                    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        }).catch(function () {
            setBusy(false);
            setStatus('Koneksi bermasalah. Periksa jaringan Anda lalu coba lagi.', 'error');
        });
    }

    function deleteResponse(button) {
        if (!button) { return; }
        if (button.getAttribute('data-armed') !== '1') {
            button.setAttribute('data-armed', '1');
            button.textContent = 'Yakin hapus? Ketuk sekali lagi';
            return;
        }
        button.disabled = true;
        postJson(deleteEndpoint, { form_id: formId, token: token }).then(function (result) {
            var body = result.body || {};
            if (body.status === 'success') {
                token = body.token || token;
                clearDraft();
                window.location.reload();
                return;
            }
            if (body.status === 'login_required' && body.login_url) {
                window.location.href = body.login_url;
                return;
            }
            button.disabled = false;
            button.removeAttribute('data-armed');
            button.textContent = 'Hapus isian';
            setStatus(body.message || 'Isian belum dapat dihapus.', 'error');
        }).catch(function () {
            button.disabled = false;
            button.removeAttribute('data-armed');
            button.textContent = 'Hapus isian';
            setStatus('Koneksi bermasalah. Silakan coba lagi.', 'error');
        });
    }

    function countdownText(target, prefix) {
        var diff = target.getTime() - Date.now();
        if (diff <= 0) { return prefix === 'open' ? 'Sudah dapat diisi.' : 'Waktu berakhir.'; }
        var minutes = Math.floor(diff / 60000);
        var days = Math.floor(minutes / 1440);
        var hours = Math.floor((minutes % 1440) / 60);
        var mins = minutes % 60;
        var parts = [];
        if (days > 0) { parts.push(days + ' hari'); }
        if (hours > 0) { parts.push(hours + ' jam'); }
        if (days === 0) { parts.push(mins + ' menit'); }
        return (prefix === 'open' ? 'Dibuka dalam ' : '') + parts.join(' ');
    }

    function initCountdown() {
        var closeBox = document.getElementById('sv-countdown');
        var openBox = document.getElementById('sv-countdown-open');
        var pairs = [];
        if (closeBox && closeBox.getAttribute('data-deadline')) {
            pairs.push({ element: closeBox, date: new Date(closeBox.getAttribute('data-deadline')), prefix: 'close' });
        }
        if (openBox && openBox.getAttribute('data-deadline')) {
            pairs.push({ element: openBox, date: new Date(openBox.getAttribute('data-deadline')), prefix: 'open' });
        }
        if (!pairs.length) { return; }

        function render() {
            pairs.forEach(function (item) {
                if (isNaN(item.date.getTime())) { return; }
                item.element.textContent = countdownText(item.date, item.prefix);
            });
        }
        render();
        window.setInterval(render, 30000);
    }

    if (form) {
        restoreDraft();
        updateProgress();
        updateSaranCounter();

        form.addEventListener('change', function (event) {
            var target = event.target;
            if (target && target.type === 'radio') {
                clearQuestionError(target.getAttribute('data-question'));
                updateProgress();
            }
            if (target === anon) { saveDraft(); }
        });

        form.addEventListener('submit', submitForm);

        if (saran) {
            saran.addEventListener('input', function () {
                updateSaranCounter();
                saveDraft();
            });
        }

        if (fieldset && fieldset.disabled) {
            form.classList.add('sv-locked');
        }
    }

    all('[data-sv-edit]').forEach(function (button) {
        button.addEventListener('click', function () {
            if (!form) { return; }
            form.removeAttribute('hidden');
            if (savedBox) { savedBox.setAttribute('hidden', 'hidden'); }
            updateProgress();
            form.scrollIntoView({ behavior: 'smooth', block: 'start' });
            var first = form.querySelector('input[type="radio"]');
            if (first) { window.setTimeout(function () { first.focus({ preventScroll: true }); }, 300); }
            setStatus('Anda dapat memperbarui isian di bawah.', 'warn');
        });
    });

    all('[data-sv-delete]').forEach(function (button) {
        button.addEventListener('click', function () { deleteResponse(button); });
    });

    initCountdown();
})();
