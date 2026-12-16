(function () {
    'use strict';

    var form = document.getElementById('blogSearchForm');
    if (!form) {
        return;
    }

    var input = document.getElementById('blogSearchInput');
    var submit = document.getElementById('blogSearchSubmit');
    var clearButton = document.getElementById('blogSearchClear');
    var status = document.getElementById('blogSearchStatus');
    var list = document.getElementById('newsList');
    var pagination = document.getElementById('newsPagination');
    var fallbackImage = form.getAttribute('data-fallback-image') || '';
    var emptyIcon = form.getAttribute('data-empty-icon') || '';
    var buttonIcon = form.getAttribute('data-button-icon') || '';
    var searchUrl = form.getAttribute('data-search-url') || '';

    if (!input || !submit || !status || !list || !searchUrl) {
        return;
    }

    var initialListHtml = list.innerHTML;
    var initialPaginationHidden = pagination ? pagination.hidden : true;
    var activeRequest = null;

    function setStatus(message, isError) {
        status.textContent = message || '';
        status.classList.toggle('is-error', !!isError);
    }

    function setLoading(isLoading) {
        form.classList.toggle('is-loading', isLoading);
        submit.disabled = isLoading;
        submit.textContent = isLoading ? 'Mencari...' : 'Cari';
        list.setAttribute('aria-busy', isLoading ? 'true' : 'false');
    }

    function syncClearButton() {
        if (clearButton) {
            clearButton.hidden = input.value.length === 0;
        }
    }

    function safeImageUrl(image) {
        var value = String(image || fallbackImage || '');
        return value.replace(/["\\\r\n]/g, '');
    }

    function createCard(item) {
        var link = document.createElement('a');
        link.className = 'news-list-1 blog-search-news-card';
        link.href = item.url || '#';
        link.title = item.title || '';
        link.style.backgroundImage = 'linear-gradient(0deg, rgba(0, 0, 0, 0.9), transparent), url("' + safeImageUrl(item.image) + '")';

        var entity = document.createElement('div');
        entity.className = 'news-entity';

        var title = document.createElement('h3');
        title.className = 'news-heading-sidebar';
        title.textContent = item.title || '';

        var category = document.createElement('div');
        category.className = 'news-cat-float-sidebar';
        var categoryText = document.createElement('div');
        categoryText.textContent = item.category || 'Berita';
        category.appendChild(categoryText);

        entity.appendChild(title);
        link.appendChild(entity);
        link.appendChild(category);

        return link;
    }

    function renderResults(items, total, query) {
        list.innerHTML = '';
        list.classList.add('blog-search-results');

        if (!items.length) {
            var empty = document.createElement('div');
            empty.className = 'content-empty-box blog-search-empty';

            if (emptyIcon) {
                var emptyImage = document.createElement('img');
                emptyImage.src = emptyIcon;
                emptyImage.alt = '';
                emptyImage.className = 'content-empty-icon';
                empty.appendChild(emptyImage);
            }

            var detail = document.createElement('div');
            detail.className = 'printing-box-detail';

            var emptyTitle = document.createElement('div');
            emptyTitle.className = 'content-empty-title';
            emptyTitle.textContent = 'Berita tidak ditemukan';

            var emptyText = document.createElement('div');
            emptyText.className = 'content-empty-p';
            emptyText.textContent = 'Tidak ada berita yang cocok dengan “' + query + '”. Coba kata kunci lain atau tampilkan semua berita.';

            detail.appendChild(emptyTitle);
            detail.appendChild(emptyText);
            empty.appendChild(detail);

            var reset = document.createElement('button');
            reset.type = 'button';
            reset.className = 'btn-content-empty';

            var resetContainer = document.createElement('div');
            resetContainer.className = 'btn-content-empty-container';

            if (buttonIcon) {
                var resetIcon = document.createElement('img');
                resetIcon.src = buttonIcon;
                resetIcon.alt = '';
                resetIcon.className = 'btn-content-empty-icon';
                resetContainer.appendChild(resetIcon);
            }

            var resetLabel = document.createElement('div');
            resetLabel.textContent = 'Tampilkan semua berita';
            resetContainer.appendChild(resetLabel);
            reset.appendChild(resetContainer);
            reset.addEventListener('click', resetSearch);

            empty.appendChild(reset);
            list.appendChild(empty);
        } else {
            var fragment = document.createDocumentFragment();
            items.forEach(function (item) {
                fragment.appendChild(createCard(item));
            });
            list.appendChild(fragment);
        }

        if (pagination) {
            pagination.hidden = true;
        }

        setStatus(
            total > 0
                ? 'Menampilkan ' + items.length + ' dari ' + total + ' hasil untuk “' + query + '”.'
                : 'Tidak ada hasil untuk “' + query + '”.',
            false
        );

        if (window.matchMedia('(max-width: 767px)').matches) {
            list.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function resetSearch(shouldFocus) {
        if (activeRequest) {
            activeRequest.abort();
            activeRequest = null;
        }

        input.value = '';
        list.innerHTML = initialListHtml;
        list.classList.remove('blog-search-results');
        list.removeAttribute('aria-busy');

        if (pagination) {
            pagination.hidden = initialPaginationHidden;
        }

        setStatus('');
        setLoading(false);
        syncClearButton();

        if (shouldFocus !== false) {
            input.focus();
        }
    }

    async function runSearch() {
        var query = input.value.trim();

        if (query.length < 2) {
            setStatus('Masukkan minimal 2 karakter untuk mencari berita.', true);
            input.focus();
            return;
        }

        if (activeRequest) {
            activeRequest.abort();
        }
        var request = new AbortController();
        activeRequest = request;

        setStatus('Mencari berita...');
        setLoading(true);

        try {
            var response = await fetch(searchUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: new URLSearchParams({ q: query }),
                credentials: 'same-origin',
                signal: request.signal
            });

            var raw = await response.text();
            var data = null;
            try {
                data = JSON.parse(raw);
            } catch (parseError) {
                var jsonStart = raw.indexOf('{');
                if (jsonStart !== -1) {
                    try {
                        data = JSON.parse(raw.slice(jsonStart));
                    } catch (secondParseError) {
                        data = null;
                    }
                }
            }

            if (!response.ok || !data || data.status !== 'success') {
                throw new Error((data && data.message) || 'Pencarian gagal. Silakan coba lagi.');
            }

            renderResults(Array.isArray(data.items) ? data.items : [], Number(data.total) || 0, query);
        } catch (error) {
            if (error.name === 'AbortError') {
                return;
            }
            setStatus(error.message || 'Pencarian gagal. Silakan coba lagi.', true);
        } finally {
            if (activeRequest === request) {
                activeRequest = null;
                setLoading(false);
            }
        }
    }

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        runSearch();
    });

    input.addEventListener('input', syncClearButton);

    if (clearButton) {
        clearButton.addEventListener('click', function () {
            resetSearch();
        });
    }

    syncClearButton();
})();
