/* ================================================================
   chat-widget.js — Widget live chat markiel-olshop (Telegram bridge)
   Tidak butuh library apa pun. Ikonnya memakai Font Awesome yang
   sudah dimuat situs. Sesi disimpan agar tidak hilang saat refresh.
   ================================================================ */
(function () {
    'use strict';

    var ENDPOINT  = 'chat.php';   // backend di folder yang sama
    var POLL_MS   = 3000;         // cek balasan tiap 3 detik
    var STORE_KEY = 'mkChatToken';

    var token       = null;
    var lastAdminId = 0;
    var pollTimer   = null;
    var isOpen      = false;

    // ---------- Bangun tampilan ----------
    var root = document.createElement('div');
    root.id = 'mk-chat';
    root.innerHTML =
        '<button id="mk-chat-launcher" aria-label="Buka live chat">' +
            '<i class="fas fa-comment-dots"></i>' +
            '<span id="mk-chat-badge">1</span>' +
        '</button>' +
        '<div id="mk-chat-panel" role="dialog" aria-label="Live chat">' +
            '<div id="mk-chat-head">' +
                '<i class="fas fa-headset" aria-hidden="true"></i>' +
                '<span class="mk-title">Chat with us' +
                    '<span class="mk-sub">Biasanya reply cepat</span>' +
                '</span>' +
                '<button id="mk-chat-reset" title="Mulai chat baru"><i class="fas fa-rotate-left"></i></button>' +
                '<button id="mk-chat-close" title="Tutup"><i class="fas fa-times"></i></button>' +
            '</div>' +
            '<div id="mk-chat-body"></div>' +
            '<div id="mk-chat-input-row">' +
                '<textarea id="mk-chat-text" rows="1" placeholder="Tulis pesan..."></textarea>' +
                '<button id="mk-chat-send" aria-label="Kirim"><i class="fas fa-paper-plane"></i></button>' +
            '</div>' +
        '</div>';
    document.body.appendChild(root);

    var launcher = document.getElementById('mk-chat-launcher');
    var badge    = document.getElementById('mk-chat-badge');
    var panel    = document.getElementById('mk-chat-panel');
    var body     = document.getElementById('mk-chat-body');
    var inputRow = document.getElementById('mk-chat-input-row');
    var textEl   = document.getElementById('mk-chat-text');

    // ---------- Util ----------
    function esc(s) { return String(s); } // dipakai via textContent (aman XSS)

    function fmtTime(unix) {
        try {
            return new Date(unix * 1000).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
        } catch (e) { return ''; }
    }

    function addBubble(text, who, unix) {
        var d = document.createElement('div');
        d.className = 'mk-msg ' + (who === 'admin' ? 'mk-admin' : 'mk-visitor');
        d.textContent = esc(text);
        if (unix) {
            var t = document.createElement('span');
            t.className = 'mk-time';
            t.textContent = fmtTime(unix);
            d.appendChild(t);
        }
        body.appendChild(d);
        body.scrollTop = body.scrollHeight;
    }

    function addNote(text) {
        var n = document.createElement('div');
        n.className = 'mk-note';
        n.textContent = text;
        body.appendChild(n);
    }

    function api(action, opts) {
        opts = opts || {};
        return fetch(ENDPOINT + '?action=' + action, opts)
            .then(function (r) { return r.json(); });
    }

    // ---------- Tampilan form ----------
    function showForm(msg) {
        stopPolling();
        inputRow.classList.remove('mk-show');
        body.innerHTML =
            '<form id="mk-chat-form">' +
                '<p class="mk-intro">Halo! Isi data singkat di bawah ini untuk memulai percakapan dengan kami.</p>' +
                '<div><label for="mk-f-name">Nama</label>' +
                    '<input id="mk-f-name" type="text" autocomplete="name" placeholder="Nama Anda"></div>' +
                '<div><label for="mk-f-wa">No. WhatsApp</label>' +
                    '<input id="mk-f-wa" type="tel" inputmode="numeric" autocomplete="tel" placeholder="08xxxxxxxxxx"></div>' +
                '<div class="mk-err" id="mk-f-err">' + (msg || '') + '</div>' +
                '<button type="submit" id="mk-chat-start">Mulai chat</button>' +
            '</form>';
        document.getElementById('mk-chat-form').addEventListener('submit', onStart);
        document.getElementById('mk-f-name').focus();
    }

    function onStart(e) {
        e.preventDefault();
        var name = document.getElementById('mk-f-name').value.trim();
        var wa   = document.getElementById('mk-f-wa').value.trim();
        var err  = document.getElementById('mk-f-err');
        var digits = wa.replace(/\D+/g, '');
        if (!name)               { err.textContent = 'Mohon isi nama Anda.'; return; }
        if (digits.length < 9)   { err.textContent = 'Nomor WhatsApp belum valid.'; return; }

        var btn = document.getElementById('mk-chat-start');
        btn.disabled = true; btn.textContent = 'Menghubungkan...';

        api('start', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name, wa: wa })
        }).then(function (res) {
            if (res && res.ok) {
                token = res.token;
                try { localStorage.setItem(STORE_KEY, token); } catch (e2) {}
                lastAdminId = 0;
                openChat();
                body.innerHTML = '';
                addNote('Percakapan dimulai. Silakan tulis pertanyaan Anda.');
                inputRow.classList.add('mk-show');
                startPolling();
                textEl.focus();
            } else {
                btn.disabled = false; btn.textContent = 'Mulai chat';
                err.textContent = (res && res.error) || 'Gagal memulai chat. Coba lagi.';
            }
        }).catch(function () {
            btn.disabled = false; btn.textContent = 'Mulai chat';
            err.textContent = 'Tidak dapat terhubung. Periksa koneksi Anda.';
        });
    }

    // ---------- Muat riwayat (saat resume) ----------
    function loadHistory() {
        body.innerHTML = '';
        inputRow.classList.add('mk-show');
        api('history&token=' + encodeURIComponent(token)).then(function (res) {
            if (!res || !res.ok) { newSession(); return; }
            if (!res.messages.length) {
                addNote('Percakapan dimulai. Silakan tulis pertanyaan Anda.');
            }
            res.messages.forEach(function (m) {
                addBubble(m.body, m.sender, m.created_at);
                if (m.sender === 'admin' && m.id > lastAdminId) lastAdminId = m.id;
            });
            startPolling();
        }).catch(function () { /* biarkan, polling tetap jalan */ startPolling(); });
    }

    // ---------- Kirim pesan ----------
    function sendMsg() {
        var msg = textEl.value.trim();
        if (!msg || !token) return;
        addBubble(msg, 'visitor', Math.floor(Date.now() / 1000));
        textEl.value = '';
        textEl.style.height = 'auto';
        api('send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: token, message: msg })
        }).catch(function () { addNote('Pesan gagal terkirim. Coba lagi.'); });
    }

    // ---------- Polling balasan ----------
    function startPolling() {
        stopPolling();
        pollTimer = setInterval(pollOnce, POLL_MS);
        pollOnce();
    }
    function stopPolling() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }

    function pollOnce() {
        if (!token) return;
        api('poll&token=' + encodeURIComponent(token) + '&after=' + lastAdminId)
            .then(function (res) {
                if (!res || !res.ok || !res.messages) return;
                res.messages.forEach(function (m) {
                    addBubble(m.body, 'admin', m.created_at);
                    if (m.id > lastAdminId) lastAdminId = m.id;
                    if (!isOpen) showBadge();
                });
            }).catch(function () {});
    }

    // ---------- Buka/tutup ----------
    function openChat() {
        isOpen = true;
        panel.classList.add('mk-open');
        launcher.classList.add('mk-open');
        launcher.querySelector('i').className = 'fas fa-chevron-down';
        hideBadge();
    }
    function closeChat() {
        isOpen = false;
        panel.classList.remove('mk-open');
        launcher.classList.remove('mk-open');
        launcher.querySelector('i').className = 'fas fa-comment-dots';
    }
    function showBadge() { badge.classList.add('mk-show'); }
    function hideBadge() { badge.classList.remove('mk-show'); }

    function newSession() {
        token = null; lastAdminId = 0;
        try { localStorage.removeItem(STORE_KEY); } catch (e) {}
        showForm('');
    }

    // ---------- Event ----------
    launcher.addEventListener('click', function () {
        if (isOpen) { closeChat(); return; }
        openChat();
        if (!token) showForm('');
    });
    document.getElementById('mk-chat-close').addEventListener('click', closeChat);
    document.getElementById('mk-chat-reset').addEventListener('click', function () {
        if (confirm('Akhiri percakapan ini dan mulai chat baru?')) newSession();
    });
    document.getElementById('mk-chat-send').addEventListener('click', sendMsg);
    textEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
    });
    textEl.addEventListener('input', function () {
        textEl.style.height = 'auto';
        textEl.style.height = Math.min(textEl.scrollHeight, 90) + 'px';
    });

    // ---------- Inisialisasi (resume sesi bila ada) ----------
    try { token = localStorage.getItem(STORE_KEY) || null; } catch (e) { token = null; }
    if (token) { loadHistory(); }   // sesi lama: siap dilanjutkan saat panel dibuka
})();
