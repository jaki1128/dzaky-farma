/* Alat bantu: format rupiah, tanggal, ikon, dan pencari data */

let S = awal();
const $ = i => document.getElementById(i);
const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = n => Math.round(n).toLocaleString('id-ID');
const rp = n => (n < 0 ? '−' : '') + 'Rp' + N(Math.abs(n));
const ik = n => `<svg class="ikon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const kom = (n, d = 1) => n.toFixed(d).replace('.', ',');
const jam = () => pukul(Date.now());

const hr = (o = 0, p = { day: 'numeric', month: 'long', year: 'numeric' }) => {
    const d = new Date();
    d.setDate(d.getDate() - o);
    return d.toLocaleDateString('id-ID', p);
};

/* tanggal tersimpan seperti 2026-12-25, ditampilkan 25 Des 2026 */
const tglId = (s, p = { day: 'numeric', month: 'short', year: 'numeric' }) => new Date(s + 'T12:00').toLocaleDateString('id-ID', p);
const pendekT = { day: 'numeric', month: 'short' };
/* berapa hari lagi sampai tanggal itu; negatif bila sudah lewat */
const hariLagi = s => Math.round((new Date(s + 'T12:00') - new Date(isoTgl() + 'T12:00')) / 864e5);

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
/* obat yang cocok dengan yang diketik: nama, kode, kandungan, atau kode batang */
const temuObat = (q, mau = () => true, n = 6) => {
    q = q.toLowerCase().trim();
    if (q.length < 2)
        return [];
    const depan = o => o.n.toLowerCase().startsWith(q) ? 0 : 1;
    return S.obat.filter(o => mau(o) && [o.n, o.kode, o.bar, o.kand].some(x => String(x || '').toLowerCase().includes(q)))
        .sort((a, b) => depan(a) - depan(b) || b.jual - a.jual).slice(0, n);
};
const namaO = o => o.p ? Pz(o.p).nama : o.nama;
/* kunjungan, termasuk resep online yang sedang ditulis dan belum dikirim */
const Kj = i => S.kunj.find(k => k.id === +i) || (S.pil.er?.id === +i ? S.pil.er : undefined);
const icd = k => ICD.find(x => x[0] === k);
const namaG = g => S.grupList.find(x => x[0] === g)?.[1] || g;
const aku = () => S.akun.find(a => a.id === S.pakai);
const punya = g => aku().g.includes(g);
const bolehA = (a, m) => a.g.some(g => (S.akses[g] || []).includes(m));
const boleh = m => bolehA(aku(), m);
const D = (k, d = '') => S.d[k] ?? d;
/* angka dari isian: 1.500.000 menjadi 1500000 */
const angkaD = (k, d = '') => +String(D(k, d)).replace(/\D/g, '');
/* kosongkan isian yang kuncinya berawalan itu */
const lupa = awalan => Object.keys(S.d).filter(k => k.startsWith(awalan)).forEach(k => delete S.d[k]);
const unitKu = () => aku()?.unit || '';
const Un = u => UNIT[u] || UNIT.umum;
const milikku = x => !unitKu() || x.unit === unitKu();
const kU = () => S.kunj.filter(milikku);
const jm = k => k.jamin || (Pz(k.p).jamin === 'BPJS' && !Un(k.unit).bpjs ? 'Umum' : Pz(k.p).jamin);
const T = () => S.tab[S.hal] || HAL[S.hal].tab?.()[0]?.[0];

const av = (n, b = '') => `<span class="av ${b}" aria-hidden="true"><svg><use href="#hex"/></svg><b>${E(n.replace(/^(dr|drg|apt)\. /, '').replace(/,.*/, '').split(/\s+/).slice(0, 2).map(x => x[0] || '').join('')
    .toUpperCase())}</b></span>`;

const gol = g => `<span class="gol g-${g}">${/alkes|lain/.test(g) ? '' : `<i aria-hidden="true">${/keras|khusus/.test(g) ? 'K' : ''}</i>`}${GOL[g]}</span>`;
const bebasJual = o => /bebas|terbatas|lain/.test(o.g);
const nm = (n, k) => `<span class="nm">${av(n)}<span><b class="tebal">${E(n)}</b>${k ? `<br><span class="redup kecil">${E(k)}</span>` : ''}</span></span>`;
const btn = (t, a, v = '', k = '', x = '') => `<button type="button" class="btn ${k}" data-a="${a}" data-v="${E(v)}" ${x}>${t}</button>`;

const saring = (k, l, d) => `<div class="saring" role="group">${l.map(([v, t]) => `<button type="button" data-a="set" data-v="${k}=${v}" aria-pressed="${D(k, d) === v}">${t}</button>`)
    .join('')}</div>`;

const fld = (l, k, o = {}) => {
    const v = E(o.b ? o.isi ?? '' : D(k, o.isi ?? ''));
    const i = 'f-' + k.replace(/\W/g, '-');
    const a = `id="${i}" ${o.b ? `data-b="${o.b}"` : `data-d="${k}"`} ${o.live ? 'data-live="1"' : ''} ${o.rp ? 'inputmode="numeric" data-rupiah="1"' : ''} ${o.x || ''}`;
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

/* p = pasien yang diubah, kosong untuk pasien baru */
const fldLahir = (k, p) => fld('Tanggal lahir', k, {
    isi: bacaLahir(p?.tl),
    ph: p?.lahir ? `${p.lahir}, lengkapi tanggalnya` : 'Pilih tanggal',
    x: `data-kalender inputmode="none" aria-haspopup="dialog" aria-expanded="false" data-awal="${p?.lahir || (unitKu() === 'anak' ? new Date().getFullYear() : 1990)}"`
});

const R = (sel, a, v, kini) => Object.assign(sel, { a, v, kini });

const tbl = (h, r, kosong = 'Belum ada data.') => r.length
    ? `<div class="gulir"><table${h.length > 2 ? ' class="stack"' : ''}><thead>
            <tr>${h.map(x => `<th${x[0] === '>' ? ' class="kn"' : ''}>${x.replace('>', '')}</th>`).join('')}</tr>
          </thead>
          <tbody>${r.map(b => `<tr${b.a
        ? ` class="bisa${b.kini ? ' kini' : ''}" data-a="${b.a}" data-v="${E(b.v)}" tabindex="0" id="r-${b.a}-${String(b.v).replace(/\W/g, '-')}"`
        : ''}>${b.map((c, i) => `<td${h[i][0] === '>' ? ' class="kn"' : ''} data-l="${h[i].replace('>', '')}">${i && /<br>/.test(c) ? `<div>${c}</div>` : c}</td>`).join('')}</tr>`)
        .join('')}</tbody>
        </table>
        </div>`
    : `<p class="redup">${kosong}</p>`;

/* daftar panjang ditampilkan 60 baris dulu, sisanya lewat tombol. Mengembalikan [baris, tombol] */
const sebagian = (l, k) => {
    const n = +D('lihat.' + k, 60);
    return [l.slice(0, n), l.length > n ? `<p class="baris ujung"><span class="redup">${N(n)} dari ${N(l.length)}</span>${btn('Tampilkan lagi', 'set', `lihat.${k}=${n + 60}`, 'b2')}</p>` : ''];
};

const kosong = (j, t) => `<div class="tumpuk" style="padding:8vh 0;text-align:center;justify-items:center">
      <p class="besar">${j}</p>
      <p class="redup" style="max-width:46ch">${t}</p>
    </div>`;

const dafis = (l, k = '') => `<dl class="dafis ${k}">${l.filter(Boolean).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
const lenc = (t, k = '') => `<span class="lencana ${k}">${t}</span>`;
const alergi = p => p.alergi.map(a => lenc('Alergi ' + E(a))).join(' ');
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

const dialog = (h, c, kelas = '') => {
    const d = $('dialog');
    d.className = kelas;
    d.innerHTML = h + `<div class="baris takcetak" style="margin-top:22px;justify-content:flex-end">${btn('Tutup', 'tutup', '', 'b2')}${c ? btn('Cetak', 'cetak') : ''}</div>`;
    d.open || d.showModal();
    /* mulai dari atas: tanpa ini browser menggulir ke tombol pertama di dalamnya */
    d.querySelector('.takcetak:last-child [data-a=tutup]').focus({ preventScroll: true });
    d.scrollTop = 0;
};

const kop = () => `<div class="kop"><svg aria-hidden="true"><use href="#lambang"/></svg><div><b>Dzaky Farma</b><p class="kecil redup">${APOTEK.alamat}</p>
      </div>
    </div>`;

/* simpan satu catatan di buku besar. l = [[akun, nilai, bagian]], lihat buku.js.
   Catatan selama shift terbuka diberi nomor shiftnya, supaya uang di laci bisa dicocokkan */
const catat = (k, ket, l, x = {}) => {
    const r = { tgl: isoTgl(), w: jam(), k, ket, l: l.filter(r => r[1]), oleh: aku()?.n || '', ...(S.shift.t ? { s: S.shift.no } : {}), ...x };
    S.jurnal.unshift(r);
    return r;
};

/* saldo satu akun sekarang; positif = debit */
const saldo = (a, u) => jum(S.jurnal, r => u && r.u !== u ? 0 : jum(r.l.filter(x => x[0] === a), x => x[1]));

/* nilai barang menurut harga pokoknya */
const nilaiS = (o, q) => Math.round(o.b * q);

/* ubah stok. Yang keluar diambil dari batch yang paling dulu kedaluwarsa,
   yang masuk ditaruh di b = [nomor batch, kedaluwarsa] */
const stok = (o, q, ket, b) => {
    const akhir = o.bts.at(-1) || ['Belum ada', o.exp];
    o.stok += q;
    if (q > 0) {
        const [no, exp] = b || akhir;
        const l = o.bts.find(x => x[0] === no && x[1] === exp);
        l ? l[2] += q : o.bts.push([no, exp, q]);
    }
    else {
        let n = -q;
        for (const x of o.bts) {
            const a = Math.min(n, x[2]);
            x[2] -= a;
            n -= a;
        }
    }
    o.bts = o.bts.filter(x => x[2] > 0).sort((x, y) => x[1] < y[1] ? -1 : 1);
    [o.batch, o.exp] = o.bts[0] || akhir;
    S.mutasi.unshift([Date.now(), o.id, q, ket, o.stok]);
};

/* barang masuk dari pemasok: harga pokoknya dirata-rata dengan sisa di rak */
const stokBeli = (o, q, nilai, ket, b) => {
    const ada = Math.max(0, o.stok);
    o.b = (ada * o.b + nilai) / (ada + q);
    o.ba = nilai / q;
    stok(o, q, ket, b);
};

/* jumlah terjual tiap bulan, untuk analisis Pareto. q negatif bila barangnya dikembalikan */
const hitungLaku = (o, q) => {
    const b = isoTgl().slice(0, 7);
    (o.bln ||= {})[b] = (o.bln[b] || 0) + q;
};

const terjual = (o, q, ket) => {
    stok(o, -q, ket);
    hitungLaku(o, q);
    if (o.titip)
        o.titip.laku += q;
};
