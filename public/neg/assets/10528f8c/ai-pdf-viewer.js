/* ============================================================
   DesaAI PDF Viewer - Digital Book UX (PDF.js canvas)
   ============================================================ */
(function () {
    'use strict';

    var PDFJS_URL = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
    var PDFJS_WORKER = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
    var pdfjsPromise = null;

    var ICONS = {
        first: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m11 17-5-5 5-5M18 17l-5-5 5-5"/></svg>',
        prev: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
        next: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
        last: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m13 17 5-5-5-5M6 17l5-5-5-5"/></svg>',
        zoomOut: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/></svg>',
        zoomIn: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6M11 8v6"/></svg>',
        fit: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
        download: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>',
        full: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/></svg>'
    };

    function loadPdfJs() {
        if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
        if (pdfjsPromise) return pdfjsPromise;

        pdfjsPromise = new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.src = PDFJS_URL;
            s.async = true;
            s.onload = function () {
                if (!window.pdfjsLib) return reject(new Error('PDF.js tidak tersedia.'));
                try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER; } catch (e) { /* noop */ }
                resolve(window.pdfjsLib);
            };
            s.onerror = function () { reject(new Error('Gagal memuat PDF.js (CDN).')); };
            document.head.appendChild(s);
        });
        return pdfjsPromise;
    }

    function safeSrc(src) {
        src = String(src || '').trim();
        if (!src) return '';
        if (/^\s*javascript:/i.test(src) || /^\s*data:text\/html/i.test(src)) return '';
        if (/^(https?:\/\/|\/|\.\.?\/)/i.test(src)) return src;
        return '';
    }

    function isBuilderCanvas() {
        try {
            return window.parent && window.parent !== window && window.parent.DesaAIMedia;
        } catch (e) { return false; }
    }

    function isMobile() {
        try {
            if (window.matchMedia && window.matchMedia('(max-width: 760px)').matches) return true;
        } catch (e) { /* noop */ }
        return (window.innerWidth || document.documentElement.clientWidth || 1200) <= 760;
    }

    function buildViews(numPages, mobile) {
        var views = [];
        var i;
        if (mobile) {
            for (i = 1; i <= numPages; i++) views.push([i]);
            return views;
        }
        views.push([1]);
        for (i = 2; i <= numPages; i += 2) {
            views.push((i + 1 <= numPages) ? [i, i + 1] : [i]);
        }
        return views;
    }

    function pageLabel(st) {
        var pages = st.views[st.view] || [];
        if (!pages.length) return '1 / ' + (st.numPages || 1);
        if (pages.length > 1) return pages[0] + '\u2013' + pages[pages.length - 1] + ' / ' + st.numPages;
        return pages[0] + ' / ' + st.numPages;
    }

    function setLoading(root, show, text) {
        var loading = root.querySelector('.aib-pdf-loading');
        if (!loading) return;
        loading.hidden = !show;
        var span = loading.querySelector('span');
        if (span && text) span.textContent = text;
    }

    function showError(root, message, src) {
        var error = root.querySelector('.aib-pdf-error');
        if (!error) return;
        error.innerHTML = '';
        var strong = document.createElement('strong');
        strong.textContent = message;
        var p = document.createElement('p');
        p.textContent = 'Dokumen tetap dapat diunduh dan dibuka langsung.';
        var a = document.createElement('a');
        a.href = src;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = 'Buka / unduh PDF';
        error.appendChild(strong);
        error.appendChild(p);
        error.appendChild(a);
        error.hidden = false;
        setLoading(root, false);
    }

    function buildShell(root, title, height) {
        root.innerHTML = '';

        var shell = document.createElement('div');
        shell.className = 'aib-pdf-shell';

        var bar = document.createElement('div');
        bar.className = 'aib-pdf-toolbar';
        bar.innerHTML =
            '<div class="aib-pdf-title"></div>' +
            '<div class="aib-pdf-group">' +
                '<button type="button" class="aib-pdf-btn aib-pdf-first" title="Awal buku" aria-label="Awal buku">' + ICONS.first + '</button>' +
                '<button type="button" class="aib-pdf-btn aib-pdf-prev" title="Halaman sebelumnya" aria-label="Halaman sebelumnya">' + ICONS.prev + '</button>' +
                '<span class="aib-pdf-pageinfo">Memuat...</span>' +
                '<button type="button" class="aib-pdf-btn aib-pdf-next" title="Halaman berikutnya" aria-label="Halaman berikutnya">' + ICONS.next + '</button>' +
                '<button type="button" class="aib-pdf-btn aib-pdf-last" title="Akhir buku" aria-label="Akhir buku">' + ICONS.last + '</button>' +
            '</div>' +
            '<div class="aib-pdf-group">' +
                '<button type="button" class="aib-pdf-btn aib-pdf-zoomout" title="Perkecil" aria-label="Perkecil">' + ICONS.zoomOut + '</button>' +
                '<span class="aib-pdf-zoom">100%</span>' +
                '<button type="button" class="aib-pdf-btn aib-pdf-zoomin" title="Perbesar" aria-label="Perbesar">' + ICONS.zoomIn + '</button>' +
                '<button type="button" class="aib-pdf-btn aib-pdf-fit" title="Sesuaikan" aria-label="Sesuaikan">' + ICONS.fit + '</button>' +
            '</div>' +
            '<div class="aib-pdf-group">' +
                '<a class="aib-pdf-btn aib-pdf-download" href="#" target="_blank" rel="noopener" title="Unduh PDF" aria-label="Unduh PDF">' + ICONS.download + '</a>' +
                '<button type="button" class="aib-pdf-btn aib-pdf-full" title="Layar penuh" aria-label="Layar penuh">' + ICONS.full + '</button>' +
            '</div>';

        var titleEl = bar.querySelector('.aib-pdf-title');
        titleEl.textContent = title;
        titleEl.title = title;

        var stage = document.createElement('div');
        stage.className = 'aib-pdf-book-stage';
        if (height > 0) {
            stage.style.height = Math.max(360, Math.min(940, height)) + 'px';
        }
        stage.innerHTML =
            '<div class="aib-pdf-spread is-cover">' +
                '<div class="aib-pdf-sheet aib-pdf-sheet-left">' +
                    '<div class="aib-pdf-page"><canvas class="aib-pdf-canvas"></canvas><span class="aib-pdf-folio"></span></div>' +
                '</div>' +
                '<div class="aib-pdf-spine"></div>' +
                '<div class="aib-pdf-sheet aib-pdf-sheet-right">' +
                    '<div class="aib-pdf-page"><canvas class="aib-pdf-canvas"></canvas><span class="aib-pdf-folio"></span></div>' +
                '</div>' +
                '<span class="aib-pdf-ribbon"></span>' +
                '<div class="aib-pdf-turn-shadow"></div>' +
            '</div>' +
            '<button type="button" class="aib-pdf-nav aib-pdf-nav-prev" title="Halaman sebelumnya" aria-label="Halaman sebelumnya">' + ICONS.prev + '</button>' +
            '<button type="button" class="aib-pdf-nav aib-pdf-nav-next" title="Halaman berikutnya" aria-label="Halaman berikutnya">' + ICONS.next + '</button>' +
            '<div class="aib-pdf-loading"><div class="aib-pdf-spinner"></div><span>Menyiapkan buku...</span></div>' +
            '<div class="aib-pdf-error" hidden></div>';

        var foot = document.createElement('div');
        foot.className = 'aib-pdf-book-foot';
        foot.innerHTML =
            '<input type="range" class="aib-pdf-slider" min="0" max="1" value="0" step="1" aria-label="Navigasi halaman">' +
            '<span class="aib-pdf-hint">\u2190 / \u2192 untuk membalik halaman</span>';

        shell.appendChild(bar);
        shell.appendChild(stage);
        shell.appendChild(foot);
        root.appendChild(shell);

        root.setAttribute('tabindex', '0');
    }

    function updateUi(root) {
        var st = root.__aibPdf;
        if (!st) return;
        var info = root.querySelector('.aib-pdf-pageinfo');
        if (info) info.textContent = st.numPages ? pageLabel(st) : 'Memuat...';
        var zoom = root.querySelector('.aib-pdf-zoom');
        if (zoom) zoom.textContent = Math.round((st.zoom || 1) * 100) + '%';

        var atStart = st.view <= 0;
        var atEnd = st.view >= (st.views.length - 1);
        ['aib-pdf-first', 'aib-pdf-prev'].forEach(function (cls) {
            var b = root.querySelector('.' + cls);
            if (b) b.disabled = atStart;
        });
        ['aib-pdf-last', 'aib-pdf-next'].forEach(function (cls) {
            var b = root.querySelector('.' + cls);
            if (b) b.disabled = atEnd;
        });
        var navPrev = root.querySelector('.aib-pdf-nav-prev');
        var navNext = root.querySelector('.aib-pdf-nav-next');
        if (navPrev) navPrev.disabled = atStart;
        if (navNext) navNext.disabled = atEnd;

        var slider = root.querySelector('.aib-pdf-slider');
        if (slider) {
            slider.max = String(Math.max(0, st.views.length - 1));
            slider.value = String(st.view);
        }
    }

    function bookSize(root, pages) {
        var st = root.__aibPdf;
        var stage = root.querySelector('.aib-pdf-book-stage');
        var availW = Math.max(230, (stage.clientWidth || 800) - (st.mobile ? 26 : 100));
        var availH = Math.max(240, (stage.clientHeight || 620) - (st.mobile ? 26 : 64));
        var ratio = st.pageRatio || 0.707;
        var pageH = availH;
        var pageW = pageH * ratio;
        var count = pages.length;
        var gap = count > 1 ? 18 : 0;
        var totalW = pageW * count + gap;
        if (totalW > availW) {
            var k = availW / totalW;
            pageW *= k;
            pageH *= k;
        }
        pageW *= st.zoom;
        pageH *= st.zoom;
        return { w: Math.max(120, Math.round(pageW)), h: Math.max(160, Math.round(pageH)), gap: count > 1 ? 18 : 0, count: count };
    }

    function renderSheet(canvas, pageNum, size) {
        var st = canvas.__aibPdf;
        if (!st || !st.doc) return Promise.resolve();
        return st.doc.getPage(pageNum).then(function (page) {
            var dpr = window.devicePixelRatio || 1;
            var viewport = page.getViewport({ scale: 1 });
            var scale = (size.w / viewport.width) * dpr;
            var vp = page.getViewport({ scale: scale });
            canvas.width = Math.max(1, Math.floor(vp.width));
            canvas.height = Math.max(1, Math.floor(vp.height));
            canvas.style.width = size.w + 'px';
            canvas.style.height = size.h + 'px';
            return page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
        });
    }

    function renderSpread(root) {
        var st = root.__aibPdf;
        if (!st || !st.doc) return;
        if (st.rendering) { st.pending = true; return; }
        st.rendering = true;

        var pages = st.views[st.view] || [];
        if (!pages.length) { st.rendering = false; return; }

        var spread = root.querySelector('.aib-pdf-spread');
        var leftSheet = root.querySelector('.aib-pdf-sheet-left');
        var rightSheet = root.querySelector('.aib-pdf-sheet-right');
        var spine = root.querySelector('.aib-pdf-spine');
        var leftCanvas = leftSheet.querySelector('canvas');
        var rightCanvas = rightSheet.querySelector('canvas');
        var leftFolio = leftSheet.querySelector('.aib-pdf-folio');
        var rightFolio = rightSheet.querySelector('.aib-pdf-folio');

        var two = pages.length > 1;
        var cover = st.view === 0 && !two && !st.mobile;
        spread.classList.toggle('is-cover', cover);
        spread.classList.toggle('is-single', !two && !cover);
        spread.classList.toggle('is-spread', two);

        leftSheet.classList.toggle('is-hidden', !two);
        spine.style.display = two ? '' : 'none';

        var size = bookSize(root, pages);
        spread.style.width = (size.w * size.count + size.gap) + 'px';
        spread.style.height = size.h + 'px';
        leftSheet.style.width = size.w + 'px';
        leftSheet.style.height = size.h + 'px';
        rightSheet.style.width = size.w + 'px';
        rightSheet.style.height = size.h + 'px';

        leftCanvas.__aibPdf = st;
        rightCanvas.__aibPdf = st;

        if (two) {
            leftFolio.textContent = pages[0];
            renderSheet(leftCanvas, pages[0], size).catch(function () { showError(root, 'Gagal menampilkan halaman.', st.src); });
        }
        rightFolio.textContent = two ? pages[1] : pages[0];
        var job = renderSheet(rightCanvas, two ? pages[1] : pages[0], size);

        Promise.resolve(job).then(function () {
            st.rendering = false;
            if (st.firstLoad) { st.firstLoad = false; setLoading(root, false); }
            updateUi(root);
            if (st.pending) { st.pending = false; renderSpread(root); }
        }).catch(function () {
            st.rendering = false;
            showError(root, 'Gagal menampilkan halaman.', st.src);
        });
    }

    function jump(root, index) {
        var st = root.__aibPdf;
        if (!st || !st.doc) return;
        index = parseInt(index, 10);
        if (isNaN(index)) return;
        index = Math.max(0, Math.min(st.views.length - 1, index));
        if (index === st.view) return;
        st.view = index;
        renderSpread(root);
    }

    function turn(root, delta) {
        var st = root.__aibPdf;
        if (!st || !st.doc || st.turning) return;
        var next = st.view + delta;
        if (next < 0 || next >= st.views.length) return;

        st.turning = true;
        var spread = root.querySelector('.aib-pdf-spread');
        spread.classList.remove('is-turn-next', 'is-turn-prev');
        // force reflow
        void spread.offsetWidth;
        spread.classList.add(delta > 0 ? 'is-turn-next' : 'is-turn-prev');

        setTimeout(function () {
            st.view = next;
            renderSpread(root);
            updateUi(root);
        }, 120);
        setTimeout(function () {
            spread.classList.remove('is-turn-next', 'is-turn-prev');
            st.turning = false;
        }, 480);
    }

    function bindControls(root, title, src) {
        function stop(e) {
            e.preventDefault();
            e.stopPropagation();
        }

        var first = root.querySelector('.aib-pdf-first');
        var prev = root.querySelector('.aib-pdf-prev');
        var next = root.querySelector('.aib-pdf-next');
        var last = root.querySelector('.aib-pdf-last');
        if (first) first.addEventListener('click', function (e) { stop(e); jump(root, 0); });
        if (prev) prev.addEventListener('click', function (e) { stop(e); turn(root, -1); });
        if (next) next.addEventListener('click', function (e) { stop(e); turn(root, 1); });
        if (last) last.addEventListener('click', function (e) { stop(e); jump(root, (root.__aibPdf.views.length || 1) - 1); });

        var navPrev = root.querySelector('.aib-pdf-nav-prev');
        var navNext = root.querySelector('.aib-pdf-nav-next');
        if (navPrev) navPrev.addEventListener('click', function (e) { stop(e); turn(root, -1); });
        if (navNext) navNext.addEventListener('click', function (e) { stop(e); turn(root, 1); });

        var zin = root.querySelector('.aib-pdf-zoomin');
        var zout = root.querySelector('.aib-pdf-zoomout');
        var fit = root.querySelector('.aib-pdf-fit');
        if (zin) zin.addEventListener('click', function (e) {
            stop(e);
            var st = root.__aibPdf; if (!st) return;
            st.fit = false;
            st.zoom = Math.min(3, (st.zoom || 1) * 1.2);
            renderSpread(root); updateUi(root);
        });
        if (zout) zout.addEventListener('click', function (e) {
            stop(e);
            var st = root.__aibPdf; if (!st) return;
            st.fit = false;
            st.zoom = Math.max(0.45, (st.zoom || 1) / 1.2);
            renderSpread(root); updateUi(root);
        });
        if (fit) fit.addEventListener('click', function (e) {
            stop(e);
            var st = root.__aibPdf; if (!st) return;
            st.fit = true; st.zoom = 1;
            renderSpread(root); updateUi(root);
        });

        var full = root.querySelector('.aib-pdf-full');
        if (full) full.addEventListener('click', function (e) {
            stop(e);
            try {
                if (root.requestFullscreen) root.requestFullscreen();
                else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
            } catch (err) { /* noop */ }
        });

        var dl = root.querySelector('.aib-pdf-download');
        if (dl) dl.href = src;

        var slider = root.querySelector('.aib-pdf-slider');
        if (slider) {
            slider.addEventListener('input', function (e) {
                e.stopPropagation();
                jump(root, slider.value);
            });
            slider.addEventListener('mousedown', function (e) { e.stopPropagation(); });
        }

        var stage = root.querySelector('.aib-pdf-book-stage');
        if (stage) {
            stage.addEventListener('mousedown', function (e) {
                var t = e.target;
                if (t && t.closest && t.closest('.aib-pdf-btn, .aib-pdf-nav, .aib-pdf-toolbar, .aib-pdf-book-foot, .aib-pdf-placeholder button, input')) {
                    e.stopPropagation();
                }
            }, true);
            stage.addEventListener('click', function (e) {
                var t = e.target;
                if (t && t.closest && t.closest('.aib-pdf-btn, .aib-pdf-nav, .aib-pdf-toolbar, .aib-pdf-book-foot, .aib-pdf-placeholder button, input')) return;
                root.focus();
            });
        }

        root.addEventListener('keydown', function (e) {
            var t = e.target;
            if (t && t.classList && t.classList.contains('aib-pdf-slider')) return;
            var k = e.key;
            if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); turn(root, -1); }
            else if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); turn(root, 1); }
            else if (k === 'Home') { e.preventDefault(); jump(root, 0); }
            else if (k === 'End') { e.preventDefault(); jump(root, (root.__aibPdf.views.length || 1) - 1); }
            else if (k === '+' || k === '=') { e.preventDefault(); if (zin) zin.click(); }
            else if (k === '-') { e.preventDefault(); if (zout) zout.click(); }
            else if (k === '0') { e.preventDefault(); if (fit) fit.click(); }
        });

        var touchX = 0, touchY = 0, touching = false;
        if (stage) {
            stage.addEventListener('touchstart', function (e) {
                if (!e.touches || !e.touches.length) return;
                touchX = e.touches[0].clientX;
                touchY = e.touches[0].clientY;
                touching = true;
            }, { passive: true });
            stage.addEventListener('touchend', function (e) {
                if (!touching) return;
                touching = false;
                var t = (e.changedTouches && e.changedTouches.length) ? e.changedTouches[0] : null;
                if (!t) return;
                var dx = t.clientX - touchX;
                var dy = t.clientY - touchY;
                if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                    turn(root, dx < 0 ? 1 : -1);
                }
            }, { passive: true });
        }

        var resizeTimer = null;
        window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(function () {
                var st = root.__aibPdf;
                if (!st || !st.doc) return;
                var mobile = isMobile();
                if (mobile !== st.mobile) {
                    var current = (st.views[st.view] || [1])[0] || 1;
                    st.mobile = mobile;
                    st.views = buildViews(st.numPages, mobile);
                    var idx = 0;
                    for (var i = 0; i < st.views.length; i++) {
                        if (st.views[i].indexOf(current) >= 0) { idx = i; break; }
                    }
                    st.view = idx;
                }
                if (st.fit) renderSpread(root);
                updateUi(root);
            }, 180);
        });

        document.addEventListener('fullscreenchange', function () {
            setTimeout(function () { renderSpread(root); updateUi(root); }, 220);
        });
    }

    function renderPlaceholder(root, title) {
        root.innerHTML = '';
        root.__aibPdf = null;
        root.removeAttribute('data-pdf-ready');

        var box = document.createElement('div');
        box.className = 'aib-pdf-placeholder';
        box.innerHTML =
            '<div class="aib-pdf-placeholder-book"><span>PDF</span></div>' +
            '<h4></h4>' +
            '<p></p>';

        var h = box.querySelector('h4');
        var p = box.querySelector('p');
        h.textContent = title || 'PDF Viewer';
        p.textContent = isBuilderCanvas()
            ? 'Pilih dokumen PDF dari Media Library untuk ditampilkan sebagai buku digital.'
            : 'PDF belum dipilih.';

        if (isBuilderCanvas()) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = 'Pilih PDF dari Media';
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();
                try {
                    window.parent.DesaAIMedia.open({ type: 'pdf' }, function (asset) {
                        if (!asset || !asset.url) return;
                        var target = root;
                        try {
                            if (window.parent.DesaAIMedia.syncPdfElement) {
                                target = window.parent.DesaAIMedia.syncPdfElement(root, asset) || root;
                            }
                        } catch (err) { target = root; }
                        root.removeAttribute('data-pdf-ready');
                        setTimeout(function () { setup(target); }, 0);
                    });
                } catch (err) { /* noop */ }
            });
            box.appendChild(btn);
        }

        root.appendChild(box);
    }

    function setup(root) {
        if (!root || !root.classList || !root.classList.contains('aib-pdf')) return;

        var src = safeSrc(root.getAttribute('data-pdf-src'));
        var title = (root.getAttribute('data-pdf-title') || '').trim() || 'Dokumen PDF';
        var height = parseInt(root.getAttribute('data-pdf-height'), 10) || 0;

        if (root.getAttribute('data-pdf-ready') === (src || '') && root.__aibPdf) {
            return;
        }

        root.removeAttribute('data-pdf-ready');
        root.__aibPdf = null;

        if (!src) {
            renderPlaceholder(root, title);
            return;
        }

        buildShell(root, title, height);

        var st = {
            src: src,
            title: title,
            doc: null,
            numPages: 0,
            views: [],
            view: 0,
            zoom: 1,
            fit: true,
            rendering: false,
            pending: false,
            pageRatio: 0.707,
            mobile: isMobile(),
            turning: false,
            firstLoad: true
        };
        root.__aibPdf = st;

        setLoading(root, true, 'Menyiapkan buku...');
        bindControls(root, title, src);

        loadPdfJs().then(function (pdfjs) {
            return pdfjs.getDocument({ url: src, withCredentials: false }).promise;
        }).then(function (doc) {
            st.doc = doc;
            st.numPages = doc.numPages;
            st.views = buildViews(doc.numPages, st.mobile);
            st.view = 0;
            return doc.getPage(1).then(function (page) {
                var vp = page.getViewport({ scale: 1 });
                if (vp && vp.width && vp.height) st.pageRatio = vp.width / vp.height;
            });
        }).then(function () {
            root.setAttribute('data-pdf-ready', src);
            updateUi(root);
            renderSpread(root);
        }).catch(function () {
            showError(root, 'Gagal memuat PDF.', src);
        });
    }

    function init(scope) {
        scope = scope || document;
        var nodes = [];
        if (scope.querySelectorAll) nodes = scope.querySelectorAll('.aib-pdf');
        for (var i = 0; i < nodes.length; i++) setup(nodes[i]);
    }

    window.DemilPdfViewer = {
        init: init,
        refresh: setup,
        loadPdfJs: loadPdfJs
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { init(document); });
    } else {
        init(document);
    }
})();
