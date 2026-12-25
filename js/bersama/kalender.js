/* Kalender untuk kolom tanggal lahir. Pasang dengan <input type="text" data-kalender>.
   Tanggal bisa dipilih, atau diketik di laptop, misalnya 17/8/1990.
   data-awal = tahun yang ditampilkan lebih dulu bila kolomnya masih kosong */

(() => {
    const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const TERLAMA = 1920;
    const PANAH = ' ArrowLeft ArrowRight ArrowUp ArrowDown ';
    const hp = matchMedia('(max-width:720px)');
    const diam = matchMedia('(prefers-reduced-motion:reduce)');

    const tirai = document.createElement('div');
    tirai.className = 'kal-tirai';
    const K = document.createElement('div');
    K.className = 'kal';
    K.setAttribute('role', 'dialog');
    K.setAttribute('aria-label', 'Pilih tanggal lahir');
    tirai.hidden = K.hidden = true;
    document.body.append(tirai, K);

    let id = '';        /* kolom yang sedang diisi; kosong berarti kalender tertutup */
    let th = 1990;
    let bl = 0;
    let daftar = '';    /* 'tahun' atau 'bulan' bila pilihannya sedang terbuka */
    let runtut = false; /* kolom masih kosong: tahun, lalu bulan, lalu tanggal */

    const kolom = () => document.getElementById(id);
    const kini = () => new Date();
    const lewat = (t, b) => new Date(t, b, 1) > kini();
    const panah = d => `<svg viewBox="0 0 8 12" width="8" height="12" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

    const petakTanggal = () => {
        const dipilih = tanggalDari(kolom()?.value);
        const awal = 1 - new Date(th, bl, 1).getDay();
        return Array.from({ length: 42 }, (_, i) => {
            const h = new Date(th, bl, awal + i);
            const s = iso(h);
            const kelas = [h.getMonth() !== bl && 'luar', s === iso(kini()) && 'kini'].filter(Boolean).join(' ');
            return `<button type="button" data-t="${s}" class="${kelas}" aria-label="${h.getDate()} ${BULAN[h.getMonth()]} ${h.getFullYear()}" aria-pressed="${s === dipilih}"${h > kini() || h.getFullYear() < TERLAMA ? ' disabled' : ''}>${h.getDate()}</button>`;
        }).join('');
    };

    const petakPilihan = () => daftar === 'bulan'
        ? BULAN.map((n, i) => `<button type="button" data-b="${i}" aria-label="${n}" aria-pressed="${!runtut && i === bl}"${lewat(th, i) ? ' disabled' : ''}>${n.slice(0, 3)}</button>`).join('')
        : Array.from({ length: kini().getFullYear() - TERLAMA + 1 }, (_, i) => TERLAMA + i)
            .map(t => `<button type="button" data-h="${t}" aria-pressed="${!runtut && t === th}">${t}</button>`).join('');

    function gambar(muncul) {
        K.innerHTML = `<div class="kal-judul"><b>Tanggal lahir</b><button type="button" data-k="tutup">Tutup</button></div>
            <div class="kal-atas">
              <button type="button" data-k="mundur" aria-label="Bulan sebelumnya"${th === TERLAMA && !bl ? ' disabled' : ''}>${panah('M6.5 1.5 2 6l4.5 4.5')}</button>
              <button type="button" data-k="bulan" aria-label="Ganti bulan, sekarang ${BULAN[bl]}" aria-expanded="${daftar === 'bulan'}">${BULAN[bl].slice(0, 3)}</button>
              <button type="button" data-k="tahun" aria-label="Ganti tahun, sekarang ${th}" aria-expanded="${daftar === 'tahun'}">${th}</button>
              <button type="button" data-k="maju" aria-label="Bulan berikutnya"${lewat(th, bl + 1) ? ' disabled' : ''}>${panah('M1.5 1.5 6 6l-4.5 4.5')}</button>
            </div>
            <div class="kal-isi">
              <div class="kal-hari"${daftar ? ' inert' : ''}>${HARI.map(h => `<span>${h}</span>`).join('')}</div>
              <div class="kal-tgl"${daftar ? ' inert' : ''}>${petakTanggal()}</div>${daftar
            ? `<div class="kal-pilih"><p>Pilih ${daftar} lahir</p><div class="kal-${daftar}">${petakPilihan()}</div></div>`
            : ''}
            </div>`;
        if (daftar === 'tahun') {
            const l = K.querySelector('.kal-tahun');
            const t = l.querySelector(`[data-h="${th}"]`);
            l.scrollTop = t.offsetTop - l.offsetTop - (l.clientHeight - t.offsetHeight) / 2;
        }
        if (muncul && daftar && !diam.matches)
            K.querySelector('.kal-pilih').animate({ opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }, { duration: 170, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }

    /* laptop: di bawah kolom, atau di atasnya, atau di sampingnya bila tidak cukup tempat. HP: diatur di CSS */
    function letak() {
        const e = kolom();
        if (!e)
            return id && tutup();
        if (hp.matches)
            return K.removeAttribute('style');
        const r = e.getBoundingClientRect();
        const w = K.offsetWidth;
        const h = K.offsetHeight;
        const jepit = (x, maks) => Math.max(12, Math.min(x, maks - 12));
        let x = jepit(r.left, innerWidth - w);
        let y = r.bottom + 8;
        if (y + h > innerHeight - 12) {
            y = r.top - 8 - h;
            if (y < 12) {
                y = jepit(r.top, innerHeight - h);
                x = r.right + 8 + w < innerWidth - 12 ? r.right + 8 : jepit(r.left - 8 - w, innerWidth - w);
            }
        }
        K.style.left = x + 'px';
        K.style.top = y + 'px';
    }

    function buka(e) {
        if (id === e.id || e.disabled)
            return;
        id = e.id;
        const [, b, t] = uraiLahir(tanggalDari(e.value));
        runtut = !t;
        th = +t || +e.dataset.awal || 1990;
        bl = t ? b - 1 : 0;
        daftar = t ? '' : 'tahun';
        [K, tirai].forEach(x => x.getAnimations().forEach(a => a.cancel()));
        tirai.hidden = K.hidden = K.inert = false;
        gambar();
        letak();
        e.setAttribute('aria-expanded', 'true');
        if (diam.matches)
            return;
        const gaya = { duration: hp.matches ? 300 : 180, easing: 'cubic-bezier(.2,.8,.2,1)' };
        K.animate(hp.matches ? { transform: ['translateY(100%)', 'none'] } : { opacity: [0, 1], transform: ['translateY(-8px)', 'none'] }, gaya);
        tirai.animate({ opacity: [0, 1] }, gaya);
    }

    function tutup(fokus) {
        const e = kolom();
        if (!id)
            return;
        id = '';
        e?.setAttribute('aria-expanded', 'false');
        if (fokus)
            e?.focus({ preventScroll: true });
        K.inert = true;
        const beres = () => id || (tirai.hidden = K.hidden = true);
        if (diam.matches)
            return beres();
        const gaya = { duration: hp.matches ? 200 : 110, easing: 'ease-in', fill: 'forwards' };
        tirai.animate({ opacity: [1, 0] }, gaya);
        K.animate(hp.matches ? { transform: ['none', 'translateY(100%)'] } : { opacity: [1, 0] }, gaya).onfinish = beres;
    }

    const isi = (e, s) => {
        e.value = bacaLahir(s);
        e.dispatchEvent(new Event('input', { bubbles: true }));
    };

    const geser = n => {
        const h = new Date(th, bl + n, 1);
        if (h > kini() || h.getFullYear() < TERLAMA)
            return;
        th = h.getFullYear();
        bl = h.getMonth();
        daftar = '';
        runtut = false;
        gambar();
    };

    const fokusi = s => K.querySelector(s)?.focus({ preventScroll: true });
    const awalFokus = () => {
        fokusi(daftar === 'tahun' ? `[data-h="${th}"]` : daftar === 'bulan' ? `[data-b="${bl}"]` : K.querySelector('[data-t][aria-pressed=true]') ? '[data-t][aria-pressed=true]' : '[data-t]:not(.luar)');
    };

    K.addEventListener('click', e => {
        /* halaman staf menutup atau menggambar ulang saat ada klik di luar panelnya */
        e.stopPropagation();
        const b = e.target.closest('button');
        if (!b)
            return;
        const { k, t, h, b: bulan } = b.dataset;
        const pakaiPapan = K.contains(document.activeElement);
        if (t) {
            const c = kolom();
            if (c)
                isi(c, t);
            return tutup(true);
        }
        if (k === 'tutup')
            return tutup(true);
        if (k === 'mundur' || k === 'maju')
            geser(k === 'maju' ? 1 : -1);
        else if (k) {
            daftar = daftar === k ? '' : k;
            gambar(true);
        }
        else if (h) {
            th = +h;
            if (lewat(th, bl))
                bl = kini().getMonth();
            daftar = runtut ? 'bulan' : '';
            gambar(true);
        }
        else {
            bl = +bulan;
            daftar = '';
            runtut = false;
            gambar();
        }
        if (pakaiPapan)
            k ? fokusi(`[data-k="${k}"]:not(:disabled)`) : awalFokus();
    });

    /* kolomnya tetap terfokus selama memilih dengan tetikus */
    K.addEventListener('mousedown', e => e.target.closest('button') && e.preventDefault());

    tirai.addEventListener('click', e => {
        e.stopPropagation();
        tutup();
    });

    document.addEventListener('click', e => {
        const c = e.target.closest?.('input[data-kalender]');
        if (c)
            buka(c);
    });

    document.addEventListener('pointerdown', e => {
        if (id && e.target !== tirai && !K.contains(e.target) && !e.target.closest?.(`#${id},label[for="${id}"]`))
            tutup();
    }, true);

    document.addEventListener('input', e => {
        const s = e.target.id === id && id && tanggalDari(e.target.value);
        if (!s)
            return;
        const [, b, t] = uraiLahir(s);
        th = +t;
        bl = b - 1;
        daftar = '';
        runtut = false;
        gambar();
    });

    /* 17/8/1990 dirapikan menjadi 17 Agustus 1990 setelah selesai diketik */
    document.addEventListener('focusout', e => {
        if (!e.target.matches?.('input[data-kalender]'))
            return;
        const s = tanggalDari(e.target.value);
        if (s && e.target.value !== bacaLahir(s))
            isi(e.target, s);
    });

    document.addEventListener('keydown', e => {
        const c = e.target.matches?.('input[data-kalender]') && e.target;
        const dalam = K.contains(e.target);
        const beres = () => {
            e.preventDefault();
            e.stopPropagation();
        };
        if (c && e.key === 'ArrowDown') {
            beres();
            buka(c);
            return awalFokus();
        }
        if (!id)
            return;
        if (e.key === 'Escape') {
            beres();
            if (dalam && daftar && !runtut) {
                const k = daftar;
                daftar = '';
                gambar();
                return fokusi(`[data-k="${k}"]`);
            }
            return tutup(true);
        }
        if (c) {
            if (e.key === 'Enter') {
                beres();
                tutup();
            }
            if (e.key === 'Tab')
                tutup();
            return;
        }
        if (!dalam)
            return;
        if (e.key === 'Tab') {
            const l = [...K.querySelectorAll('button:not(:disabled)')].filter(b => b.offsetParent && !b.closest('[inert]'));
            const i = l.indexOf(e.target) + (e.shiftKey ? -1 : 1);
            beres();
            return l[(i + l.length) % l.length].focus({ preventScroll: true });
        }
        if (/^Page(Up|Down)$/.test(e.key) && !daftar) {
            beres();
            geser(e.key === 'PageDown' ? 1 : -1);
            return awalFokus();
        }
        if (!PANAH.includes(` ${e.key} `) || e.target.dataset.k)
            return;
        beres();
        const lebar = e.target.dataset.t ? 7 : e.target.dataset.h ? 5 : 4;
        const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -lebar, ArrowDown: lebar }[e.key];
        if (e.target.dataset.t) {
            const [d, b, t] = uraiLahir(e.target.dataset.t).map(Number);
            const h = new Date(t, b - 1, d + n);
            if (h > kini() || h.getFullYear() < TERLAMA)
                return;
            if (h.getMonth() !== bl)
                geser(h > new Date(th, bl, 1) ? 1 : -1);
            return fokusi(`[data-t="${iso(h)}"]`);
        }
        const l = [...e.target.parentNode.children];
        l[l.indexOf(e.target) + n]?.focus();
    }, true);

    addEventListener('scroll', e => id && !K.contains(e.target) && letak(), { capture: true, passive: true });
    addEventListener('resize', () => id && letak());
})();
