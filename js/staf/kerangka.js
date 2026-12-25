/* Kerangka layar: menu samping, judul, tab, dan panel */

const peran0 = a => a.g.map(g => g === 'dokter' && a.unit ? Un(a.unit).n : namaG(g)).join(' dan ');
let kunciLama = '';
let panelLama = '';

/* pasien yang sedang terpilih di daftar antrean */
const terpilih = K => K.querySelector('.antre [aria-pressed=true]');

function gambar() {
    const luar = !aku();
    $('masuk').hidden = !luar;
    $('app').hidden = luar;
    document.body.classList.toggle('br', !luar && S.hal === 'home');
    document.body.classList.toggle('dalam', !luar);
    if (luar) {
        gambarMasuk();
        kunciLama = '';
        sorotLama = tabLama = null;
        simpan();
        return;
    }
    if (!HAL[S.hal] || !boleh(S.hal)) {
        S.hal = 'home';
        S.panel = null;
    }
    document.body.classList.toggle('br', S.hal === 'home');
    const a = document.activeElement;
    const id = a?.id;
    const pos = a?.selectionStart;
    const K = $('kertas');
    const H = HAL[S.hal];
    const kini = [S.pakai, S.hal, T(), S.hal === 'erm' ? S.pil.erm : ''].join();
    const sama = kini === kunciLama;
    const geser = sama ? [K, ...K.querySelectorAll('.lajur>*,.gulir')].map(e => [e.scrollTop, e.scrollLeft]) : [];
    const orang = terpilih(K)?.dataset.v;
    const kj = KERJA();
    const n = {};
    const m0 = $('samping').querySelector('nav')?.scrollTop || 0;
    kj.forEach(x => {
        if (x.u >= 0)
            n[x.m] = (n[x.m] || 0) + 1;
    });
    const telat = telatT().length;
    const halLama = kunciLama.split(',')[1];
    $('sisi').innerHTML = `<div class="merek"><svg aria-hidden="true"><use href="#lambang"/></svg><span>Dzaky Farma${unitKu() ? `<small>${Un(unitKu()).n}</small>` : ''}</span></div><button type="button" class="cari" data-a="cari">${ik('cari')}Cari<kbd>Ctrl K</kbd></button><nav aria-label="Menu">${MENU.map(([j, m]) => {
        m = m.filter(x => boleh(x[0]));
        const l = m.map(x => `<a href="#${x[0]}" class="${x[3] || ''}${x[0] === S.hal ? ' kini' : ''}"${x[0] === S.hal ? ' aria-current="page"' : ''}>${ik(x[2])}${x[1]}${n[x[0]] ? `<i${x[0] === 'ri' && telat ? ' class="merah"' : ''}>${n[x[0]]}</i>` : ''}</a>`)
            .join('');
        return !m.length
            ? ''
            : !j ? l : `<details data-j="${j}"${S.lipat[j] ? '' : ' open'}><summary>${j}${ik('kanan')}</summary>${l}</details>`;
    })
        .join('')}<a href="#logout" data-a="keluar" style="margin-top:14px">${ik('keluar')}Logout</a></nav>`;
    const nv = $('samping').querySelector('nav');
    nv.scrollTop = m0;
    if (!sama)
        nv.querySelector('.kini')?.scrollIntoView({ block: 'nearest' });
    geserSorot(nv);
    $('judul').textContent = NM[S.hal];
    $('anak').innerHTML = H.sub?.() || '';
    $('alat').innerHTML = H.alat?.(T()) || '';
    document.title = NM[S.hal] + ' | Dzaky Farma';
    $('sebagai').innerHTML = S.akun.filter(x => x.aktif && x.g.length).map(x => `<option value="${x.id}"${x.id === S.pakai ? ' selected' : ''}>${E(peran0(x))}, ${E(x.n)}</option>`)
        .join('');
    const tb = H.tab?.() || [];
    $('tab').innerHTML = tb.map(([k, t]) => `<button type="button" role="tab" id="t-${k}" aria-selected="${k === T()}" tabindex="${k === T() ? 0 : -1}" data-a="tab" data-v="${k}">${t}</button>`)
        .join('');
    {
        const w = $('tab');
        const b = w.querySelector('[aria-selected=true]');
        if (b)
            w.scrollLeft = Math.max(0, b.offsetLeft + b.offsetWidth + 40 - w.clientWidth);
        geserTab(w, b, halLama === S.hal);
    }
    const isi = H.isi(T());
    K.innerHTML = isi;
    K.classList.toggle('penuh', /^<(div|section) class="(lajur|kios)/.test(isi));
    const pl = terpilih(K);
    /* pasiennya berganti: mulai lagi dari atas, supaya namanya terbaca dan tidak salah orang */
    const lain = pl && orang && pl.dataset.v !== orang;
    if (lain)
        K.scrollTop = 0;
    if (sama)
        [K, ...K.querySelectorAll('.lajur>*,.gulir')].forEach((e, i) => {
            if (geser[i] && (!lain || e !== K && e.querySelector('.antre')))
                [e.scrollTop, e.scrollLeft] = geser[i];
        });
    else {
        K.scrollTop = 0;
        const b = K.querySelector('.bangsal');
        const t = b?.querySelector('th.kini');
        if (t)
            b.parentNode.scrollLeft = Math.max(0, t.offsetLeft - b.querySelector('th').offsetWidth - t.offsetWidth);
    }
    /* di HP antreannya mendatar: yang terpilih digeser supaya utuh */
    if (pl) {
        const w = pl.closest('.antre');
        w.scrollLeft = pl.offsetLeft - w.offsetLeft - 14;
    }
    kunciLama = kini;
    const P = $('panel');
    const pk = S.panel ? S.panel.j + S.panel.v : '';
    if (S.panel && PANEL[S.panel.j]) {
        const [j, b] = PANEL[S.panel.j](S.panel.v);
        const y = P.querySelector('div')?.scrollTop || 0;
        P.innerHTML = `<header>
              <h2>${j}</h2><button type="button" class="x" id="panel-x" data-a="tutupPanel" aria-label="Tutup rincian">${ik('silang')}</button></header>
            <div>${b}</div>`;
        P.hidden = false;
        if (pk === panelLama)
            P.querySelector('div').scrollTop = y;
        else {
            if (!panelLama)
                main(P, { transform: ['translateX(36px)', 'none'], opacity: [0, 1] });
            $('panel-x').focus({ preventScroll: true });
        }
    }
    else {
        if (!P.hidden)
            tutupHalus(P);
        P.hidden = true;
        P.innerHTML = '';
    }
    $('akun-av').innerHTML = av(aku().n);
    $('akun-n').textContent = aku().n;
    $('akun-g').textContent = peran0(aku()) === aku().n ? '' : peran0(aku());
    if (pk === panelLama && id && $(id) && document.activeElement !== $(id)) {
        const e = $(id);
        e.focus({ preventScroll: true });
        if (pos != null)
            try {
                e.setSelectionRange(pos, pos);
            }
            catch {
            }
    }
    panelLama = pk;
    gambarNotif();
    if (!sama)
        K.querySelector('.garisH')?.scrollTo(9e3, 0);
    resepMasuk();
    if (!sama)
        masukHalus(K, S.hal === 'home');
    simpan();
}
