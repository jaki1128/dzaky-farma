/* Alat bantu: format rupiah, tanggal, ikon, dan pencari data */

let S = awal();
const $ = i => document.getElementById(i);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = n => Math.round(n).toLocaleString('id-ID');
const rp = n => (n < 0 ? '−' : '') + 'Rp' + N(Math.abs(n));
const ik = n => `<svg class="ikon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const jum = (a, f = x => x) => a.reduce((t, x) => t + f(x), 0);
const kom = (n, d = 1) => n.toFixed(d).replace('.', ',');
const jam = () => pukul(Date.now());

const hr = (o = 0, p = { day: 'numeric', month: 'long', year: 'numeric' }) => {
    const d = new Date();
    d.setDate(d.getDate() - o);
    return d.toLocaleDateString('id-ID', p);
};


/* umur dari tanggal lahir lengkap; data lama yang hanya punya tahun dihitung dari tahunnya */
const usia = p => {
    const [d, b, t] = uraiLahir(p.tl).map(Number);
    const h = new Date();
    if (!d)
        return p.lahir ? `${h.getFullYear() - p.lahir} tahun` : 'umur belum diisi';
    const bl = (h.getFullYear() - t) * 12 + h.getMonth() + 1 - b - (h.getDate() < d ? 1 : 0);
    return bl >= 24 ? `${Math.floor(bl / 12)} tahun` : bl ? `${bl} bulan` : 'kurang dari 1 bulan';
};
const lahirP = p => bacaLahir(p.tl) || p.lahir || 'Belum diisi';

const mnt = t => Math.max(0, Math.round((Date.now() - t) / 6e4));

const lama = t => {
    const m = mnt(t);
    return m < 1 ? 'baru saja' : m < 60 ? m + ' menit' : `${Math.floor(m / 60)} jam${m % 60 ? ` ${m % 60} mnt` : ''}`;
};

const Pz = i => S.pasien.find(p => p.id === +i);
const Ob = i => S.obat.find(o => o.id === +i);
const namaO = o => o.p ? Pz(o.p).nama : o.nama;
const Kj = i => S.kunj.find(k => k.id === +i);
const icd = k => ICD.find(x => x[0] === k);
const namaG = g => S.grupList.find(x => x[0] === g)?.[1] || g;
const aku = () => S.akun.find(a => a.id === S.pakai);
const punya = g => aku().g.includes(g);
const bolehA = (a, m) => a.g.some(g => (S.akses[g] || []).includes(m));
const boleh = m => bolehA(aku(), m);
const D = (k, d = '') => S.d[k] ?? d;
const unitKu = () => aku()?.unit || '';
const Un = u => UNIT[u] || UNIT.umum;
const milikku = x => !unitKu() || x.unit === unitKu();
const kU = () => S.kunj.filter(milikku);
const jm = k => k.jamin || (Pz(k.p).jamin === 'BPJS' && !Un(k.unit).bpjs ? 'Umum' : Pz(k.p).jamin);
const T = () => S.tab[S.hal] || HAL[S.hal].tab?.()[0]?.[0];

const av = (n, b = '') => `<span class="av ${b}" aria-hidden="true"><svg><use href="#hex"/></svg><b>${E(n.replace(/^(dr|drg|apt)\. /, '').replace(/,.*/, '').split(/\s+/).slice(0, 2).map(x => x[0] || '').join('')
    .toUpperCase())}</b></span>`;

const gol = g => `<span class="gol g-${g}">${/alkes|lain/.test(g) ? '' : `<i aria-hidden="true">${g === 'keras' ? 'K' : ''}</i>`}${GOL[g]}</span>`;
const bebasJual = o => /bebas|terbatas|lain/.test(o.g);
const nm = (n, k) => `<span class="nm">${av(n)}<span><b class="tebal">${E(n)}</b>${k ? `<br><span class="redup kecil">${k}</span>` : ''}</span></span>`;
const btn = (t, a, v = '', k = '', x = '') => `<button type="button" class="btn ${k}" data-a="${a}" data-v="${E(v)}" ${x}>${t}</button>`;

const saring = (k, l, d) => `<div class="saring" role="group">${l.map(([v, t]) => `<button type="button" data-a="set" data-v="${k}=${v}" aria-pressed="${D(k, d) === v}">${t}</button>`)
    .join('')}</div>`;

const fld = (l, k, o = {}) => {
    const v = E(o.b ? o.isi ?? '' : D(k, o.isi ?? ''));
    const i = 'f-' + k.replace(/\W/g, '-');
    const a = `id="${i}" ${o.b ? `data-b="${o.b}"` : `data-d="${k}"`} ${o.live ? 'data-live="1"' : ''} ${o.x || ''}`;
    const s = String(o.b ? o.isi ?? '' : D(k, o.isi ?? (o.pil?.[0]?.[0] && Array.isArray(o.pil[0]) ? o.pil[0][0] : o.pil?.[0] ?? '')));
    return `<div class="${o.kls || ''}">${l ? `<label class="lab" for="${i}">${l}</label>` : ''}${o.pil
        ? `<select ${a}>${o.pil.map(p => {
            const [q, t] = Array.isArray(p) ? p : [p, p];
            return `<option value="${E(q)}"${String(q) === s ? ' selected' : ''}>${E(t)}</option>`;
        })
            .join('')}</select>`
        : o.luas
            ? `<textarea ${a} placeholder="${E(o.ph || '')}">${v}</textarea>`
            : `<input ${a} type="${o.tipe || 'text'}" value="${v}" placeholder="${E(o.ph || '')}" autocomplete="off">`}</div>`;
};

/* tiga kotak tanggal lahir; p = pasien yang diubah, kosong untuk pasien baru */
const fldLahir = (k, p) => {
    const [d, b, t] = p?.tl ? uraiLahir(p.tl) : ['', '', p?.lahir || ''];
    return `<fieldset class="penuh"><legend class="lab">Tanggal lahir</legend><div class="lahir">${fld('', k + '.tgl', { isi: d, ph: 'Tanggal', x: 'inputmode="numeric" maxlength="2" aria-label="Tanggal lahir"' })}${fld('', k + '.bln', { isi: b, pil: [['', 'Bulan'], ...BULAN.map((n, i) => [i + 1, n])], x: 'aria-label="Bulan lahir"' })}${fld('', k + '.thn', { isi: t, ph: 'Tahun', x: 'inputmode="numeric" maxlength="4" aria-label="Tahun lahir"' })}</div></fieldset>`;
};

const R = (sel, a, v, kini) => Object.assign(sel, { a, v, kini });

const tbl = (h, r, kosong = 'Belum ada data.') => r.length
    ? `<div class="gulir"><table${h.length > 2 ? ' class="stack"' : ''}><thead>
            <tr>${h.map(x => `<th${x[0] === '>' ? ' class="kn"' : ''}>${x.replace('>', '')}</th>`).join('')}</tr>
          </thead>
          <tbody>${r.map(b => `<tr${b.a
        ? ` class="bisa${b.kini ? ' kini' : ''}" data-a="${b.a}" data-v="${E(b.v)}" tabindex="0" id="r-${b.a}-${String(b.v).replace(/\W/g, '-')}"`
        : ''}>${b.map((c, i) => `<td${h[i][0] === '>' ? ' class="kn"' : ''} data-l="${h[i].replace('>', '')}">${c}</td>`).join('')}</tr>`)
        .join('')}</tbody>
        </table>
        </div>`
    : `<p class="redup">${kosong}</p>`;

const kosong = (j, t) => `<div class="tumpuk" style="padding:8vh 0;text-align:center;justify-items:center">
      <p class="besar">${j}</p>
      <p class="redup" style="max-width:46ch">${t}</p>
    </div>`;

const dafis = (l, k = '') => `<dl class="dafis ${k}">${l.filter(Boolean).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
const lenc = (t, k = '') => `<span class="lencana ${k}">${t}</span>`;
const alergi = p => p.alergi.map(a => lenc('Alergi ' + a)).join(' ');
let kt;

const alamat = (u, b) => {
    try {
        history[b ? 'pushState' : 'replaceState'](null, '', u);
    }
    catch {
    }
};

const kabar = t => {
    const k = $('kabar');
    k.textContent = t;
    k.classList.add('ada');
    clearTimeout(kt);
    kt = setTimeout(() => k.classList.remove('ada'), 3200);
};

const dialog = (h, c) => {
    const d = $('dialog');
    d.innerHTML = h + `<div class="baris takcetak" style="margin-top:22px;justify-content:flex-end">${btn('Tutup', 'tutup', '', 'b2')}${c ? btn('Cetak', 'cetak') : ''}</div>`;
    d.open || d.showModal();
};

const kop = () => `<div class="kop"><svg aria-hidden="true"><use href="#lambang"/></svg><div><b>Dzaky Farma</b><p class="kecil redup">${APOTEK.alamat}</p>
      </div>
    </div>`;

const catat = (ket, m, k, cara, j = 'klinik') => {
    S.jurnal.unshift([0, jam(), ket, m, k, cara, j]);
    if (cara === 'Tunai' && S.shift.buka)
        S.shift.tunai += m - k;
};

const stok = (o, q, ket) => {
    o.stok += q;
    S.mutasi.unshift([Date.now(), o.id, q, ket, o.stok]);
};

const terjual = (o, q, ket) => {
    stok(o, -q, ket);
    if (o.titip)
        o.titip.laku += q;
};
