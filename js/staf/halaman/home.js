/* Home */

const kalimat = () => {
    const n = s => kU().filter(k => k.st === s).length;
    const b = n('tunggu') + n('periksa');
    const r = n('obat');
    const h = kU().filter(k => k.st !== 'selesai').length;
    if (unitKu())
        return b ? `${b} pasien menunggu diperiksa` : 'Ruang tunggu kosong';
    if (punya('admin') || punya('apoteker'))
        return r ? `${r} resep menunggu disiapkan` : 'Tidak ada resep menunggu';
    if (punya('analis'))
        return n('lab') ? `${n('lab')} permintaan lab menunggu` : 'Tidak ada permintaan lab';
    if (punya('kasir'))
        return n('kasir') ? `${n('kasir')} tagihan menunggu dibayar` : 'Tidak ada tagihan menunggu';
    if (punya('pemilik'))
        return `Pendapatan hari ini ${rp(dapatH(0, 'apotek') + dapatH(0, 'klinik'))}`;
    return `${h} pasien di empat klinik`;
};

const pendek = n => {
    const w = n.split(' ');
    return /^(.{1,2}|.*\.)$/.test(w[0]) ? w.slice(0, 2).join(' ') : w[0];
};

const garisHari = () => {
    const kini = Date.now();
    const l = [...kU()].sort((a, b) => a.t - b.t);
    const a = Math.min(kini - 3 * 36e5, (l[0]?.t || kini) - 15 * 6e4);
    const b = kini + 75 * 6e4;
    const W = Math.max(660, Math.min(1560, $('kertas').clientWidth - (innerWidth > 720 ? 64 : 28)));
    const X = t => 20 + (t - a) / (b - a) * (W - 40);
    const Y = x => 92 + 26 * Math.sin(x / W * 6.6 + .5) + 10 * Math.sin(x / W * 13 + 1);
    const jl = (p, q) => {
        let d = '';
        for (let x = p; x <= q; x += 8)
            d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${Y(x).toFixed(1)}`;
        return d;
    };
    const xn = X(kini);
    let jm = '';
    const d = new Date(a);
    d.setMinutes(0, 0, 0);
    for (let t = +d + 36e5; t < b; t += 36e5)
        jm += `<text x="${X(t)}" y="172" text-anchor="middle">${pukul(t)}</text>`;
    let ak = -99;
    return `<div class="garisH"><svg width="${W}" height="180" viewBox="0 0 ${W} 180" role="group" aria-label="Pasien hari ini menurut jam datang"><path d="${jl(20, xn)}" fill="none" stroke="#2727dd" stroke-width="2.500"/><path d="${jl(xn, W - 20)}" fill="none" stroke="#d3d6e6" stroke-width="2.500"/>${jm}<line x1="${xn}" x2="${xn}" y1="${Y(xn) - 34}" y2="${Y(xn) + 34}" stroke="#16173a" stroke-width="1.500"/><text x="${xn}" y="${Y(xn) - 42}" text-anchor="middle" class="nm2">Sekarang</text>${l.map((k, i) => {
        const x = X(k.t);
        const y = Y(x);
        const n = k.st === 'selesai';
        const m = ['tunggu', 'periksa'].includes(k.st);
        const up = i % 2 === 0;
        return `<g class="p" tabindex="0" role="button" id="gh-${k.id}" data-a="panel" data-v="kunj/${k.id}" aria-label="${k.no} ${E(Pz(k.p).nama)}, ${ST[k.st]}"><circle cx="${x}" cy="${y}" r="26" fill="transparent"/><use href="#hex" x="${x - 13}" y="${y - 14.500}" width="26" height="29" fill="${n ? '#2727dd' : m ? '#fff' : '#efc325'}" stroke="${n || m ? '#2727dd' : '#efc325'}" stroke-width="16"/><text class="nm2" x="${x}" y="${up ? y - 26 : y + 37}" text-anchor="middle">${E(pendek(Pz(k.p).nama))}</text></g>`;
    })
        .join('')}</svg></div>`;
};

/* peta sambungan: empat klinik mengalir ke apotek, lalu ke kasir. Emas = resep yang harus disiapkan */
const lebarK = () => Math.min(1560, $('kertas').clientWidth - (innerWidth > 720 ? 64 : 28));
const diSt = (u, ...s) => S.kunj.filter(k => k.unit === u && s.includes(k.st)).sort((a, b) => a.sejak - b.sejak);
const heksP = (k, x, y, c = '') => `<g class="p ${c}" id="pt-${k.id}" tabindex="0" role="button" data-a="panel" data-v="kunj/${k.id}" aria-label="${k.no} ${E(Pz(k.p).nama)}, ${ST[k.st]}"><title>${E(Pz(k.p).nama)}, ${ST[k.st].toLowerCase()}</title><use href="#hex" x="${x - 23.5}" y="${y - 26}" width="47" height="52"/><text x="${x}" y="${y + 5}" text-anchor="middle">${k.no}</text></g>`;

const barisP = (a, cap, X, y, c, u) => a.length <= cap
    ? a.map((k, n) => heksP(k, X(n), y, c)).join('')
    : a.slice(0, cap - 1).map((k, n) => heksP(k, X(n), y, c)).join('') + `<g class="p n ${c}" tabindex="0" role="button" data-a="${u ? 'panel' : 'buka'}" data-v="${u ? 'klinik/' + u : 'kasir'}" aria-label="${a.length - cap + 1} pasien lagi"><use href="#hex" x="${X(cap - 1) - 23.5}" y="${y - 26}" width="47" height="52"/><text x="${X(cap - 1)}" y="${y + 5}" text-anchor="middle">${cap > 1 ? '+' : ''}${a.length - cap + 1}</text></g>`;

const peta = () => {
    const W = lebarK();
    const rs = S.kunj.filter(k => k.st === 'obat').length;
    const ks = S.kunj.filter(k => k.st === 'kasir').sort((a, b) => a.sejak - b.sejak);
    const sl = S.kunj.filter(k => k.st === 'selesai').length;
    if (W < 820)
        return `<ul class="petaK">${U4.map(u => {
            const a = diSt(u, 'tunggu', 'periksa').length;
            const l = diSt(u, 'lab').length;
            const r = diSt(u, 'obat').length;
            return `<li><button type="button" data-a="panel" data-v="klinik/${u}"><span class="hx"><svg aria-hidden="true"><use href="#hex"/></svg><b>${UNIT[u].h}</b></span><span><b class="tebal">${UNIT[u].n}</b><small>${[a && a + ' menunggu dokter', l && l + ' di lab'].filter(Boolean).join(', ') || 'Ruang tunggu kosong'}</small></span>${r ? `<i>${r} resep</i>` : ''}</button></li>`;
        })
            .join('')}<li class="apt"><button type="button" ${boleh('resep') ? 'data-a="buka" data-v="resep/masuk"' : 'disabled'}><span class="hx"><svg aria-hidden="true"><use href="#hex"/></svg></span><span><b class="tebal">Apotek</b><small>${rs} resep menunggu, ${ks.length} di kasir, ${sl} selesai</small></span></button></li>
            </ul>`;
    const Y = [60, 124, 188, 252];
    const yc = 156;
    const x0 = 162;
    const xo = Math.round(W * .66);
    const xl = x0 + (xo - x0) * .47;
    const xr = xo - 132;
    const mx = Math.max(1, Math.floor((xl - 54 - 186) / 51) + 1);
    const tk = x => x.toFixed(1);
    const jl = i => i === 0 || i === 3
        ? `M40 ${Y[i]}H${xo - 122}C${xo - 72} ${Y[i]} ${xo - 62} ${Y[i] + (i ? -14 : 14)} ${xo - 26} ${yc + (i ? 34 : -34)}`
        : `M40 ${Y[i]}H${xo - 40}`;
    const xk = xo + 66 + 46;
    const mk = Math.max(1, Math.floor((W - 34 - 55 - xk) / 51) + 1);
    const nr = xr - 51 - xl >= 53 ? 2 : 1;
    return `<div class="peta"><svg width="${W}" height="284" viewBox="0 0 ${W} 284" role="group" aria-label="Peta empat klinik ke apotek dan kasir"><g fill="none" stroke="#b9bff0" stroke-width="2.5">${U4.map((u, i) => `<path id="jl-${u}" d="${jl(i)}"/>`).join('')}<path d="M${xo} ${yc}H${W - 34}"/></g><g class="kp"><text x="162" y="15">Menunggu dokter</text><text x="${tk(xl)}" y="15" text-anchor="middle">Lab</text><text x="${xr}" y="15" text-anchor="middle">Resep</text><text x="${xk - 22}" y="${yc - 40}">Kasir</text><text x="${W - 34}" y="${yc - 40}" text-anchor="middle">Selesai</text></g>
${U4.map((u, i) => {
        const y = Y[i];
        const a = diSt(u, 'periksa', 'tunggu').sort((p, q) => (q.st === 'periksa') - (p.st === 'periksa'));
        const l = diSt(u, 'lab');
        const r = diSt(u, 'obat');
        return `<g class="kl" tabindex="0" role="button" data-a="panel" data-v="klinik/${u}" aria-label="${UNIT[u].n}"><rect x="0" y="${y - 22}" width="154" height="44" fill="#fff"/><use href="#hex" x="2" y="${y - 19}" width="34" height="38"/><text class="hf" x="19" y="${y + 4.5}" text-anchor="middle">${UNIT[u].h}</text><text class="nk" x="46" y="${y + 5}">${UNIT[u].n}</text></g>${barisP(a, mx, n => 186 + n * 51, y, '', u)}${barisP(l, 1, () => xl, y, '', u)}${barisP(r, nr, n => xr - n * 51, y, 'r', u)}`;
    })
        .join('')}
${barisP(ks, mk, n => xk + n * 51, yc, '', '')}<g class="sl"><use href="#hex" x="${W - 57.5}" y="${yc - 26}" width="47" height="52"/><text x="${W - 34}" y="${yc + 5}" text-anchor="middle">${sl}</text></g>
<g class="ap" ${boleh('resep') ? 'tabindex="0" role="button" data-a="buka" data-v="resep/masuk"' : 'role="img"'} aria-label="Apotek, ${rs} resep menunggu"><use href="#hex" x="${xo - 66}" y="${yc - 74}" width="132" height="148"/><text class="j" x="${xo}" y="${yc + 1}" text-anchor="middle">Apotek</text><text x="${xo}" y="${yc + 23}" text-anchor="middle">${rs ? rs + ' resep' : 'Tidak ada resep'}</text></g></svg></div>`;
};

let kenalR = null;
let kenalM = null;
let dariTab = false;

const resepMasuk = () => {
    const r = S.kunj.filter(k => k.st === 'obat');
    const m = S.minta.filter(x => !x.st);
    const br = kenalR ? r.filter(k => !kenalR.has(k.id)) : [];
    const bm = kenalM ? m.filter(x => !kenalM.has(x.id)) : [];
    kenalR = new Set(r.map(k => k.id));
    kenalM = new Set(m.map(x => x.id));
    const luar = dariTab;
    dariTab = false;
    if (!aku() || unitKu())
        return;
    if (luar && br[0] && boleh('resep'))
        kabar(`Resep baru dari ${Un(br[0].unit).n}: ${Pz(br[0].p).nama}`);
    else if (luar && bm[0] && boleh('stok'))
        kabar(`Permintaan obat dari ${Un(bm[0].unit).n}`);
    if (S.hal === 'home' && !tenang())
        br.forEach(k => {
            const j = $('jl-' + k.unit);
            if (!j?.getTotalLength)
                return;
            const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            const L = j.getTotalLength();
            const t0 = performance.now();
            c.setAttribute('r', 9);
            c.setAttribute('fill', '#efc325');
            j.parentNode.after(c);
            const lj = t => {
                const q = Math.min(1, (t - t0) / 1100);
                const p = j.getPointAtLength(L * (1 - (1 - q) ** 2));
                c.setAttribute('cx', p.x);
                c.setAttribute('cy', p.y);
                q < 1 && c.isConnected ? requestAnimationFrame(lj) : c.remove();
            };
            requestAnimationFrame(lj);
        });
};

HAL.home = { isi() {
        const l = KERJA();
        const ut = ['dokter:rj', 'apoteker:resep', 'analis:lab', 'kasir:kasir'].find(x => !punya('admin') && punya(x.split(':')[0]))
            ?.split(':')[1];
        const n0 = l.findIndex(x => x.m === ut && x.u >= 0);
        if (n0 > 0)
            l.unshift(...l.splice(n0, 1));
        const a = l[0];
        const semua = D('kerja') === 'semua';
        const sisa = l.slice(1);
        const t = semua ? sisa : sisa.slice(0, 4);
        const i = pegKu();
        const pg = i >= 0 && (absenHari(i) || {});
        const kj = a && ['keRj', 'keResep', 'keKasir'].includes(a.a) ? Kj(a.v) : null;
        const p = kj && Pz(kj.p);
        const uk = unitKu();
        return `<section class="muka2"><p class="tgl${uk ? ' uk' : ''}">${uk ? `<b>${Un(uk).n}</b><i>, </i>` : ''}<span>${hr(0, { weekday: 'long', day: 'numeric', month: 'long' })}</span></p>
            <h1>${kalimat()}</h1>${a
            ? `<p class="nx">Berikutnya <b>${p ? E(p.nama) : E(a.j)}</b>${p
                ? `, ${uk ? '' : Un(kj.unit).n + ', '}${uk ? 'datang' : 'menunggu'} ${lama(kj.sejak)}${uk ? ' lalu' : ''}`
                : a.ket ? ', ' + E(a.ket) : ''} ${p?.alergi.length ? alergi(p) : ''}</p>`
            : '<p class="nx">Semua pekerjaan selesai. Yang baru akan muncul di sini.</p>'}<div class="absen">${a ? btn(a.aksi === 'Buka' && a.m === 'ri' ? 'Buka papan rawat inap' : a.aksi, a.a, a.v) : ''}${pg
            ? pg.st
                ? `<span>${pg.st === 'izin' ? 'Izin' : 'Sakit'} hari ini</span>`
                : pg.p
                ? `<span>Masuk ${pg.m}, pulang ${pg.p}</span>`
                : btn(pg.m ? 'Absen pulang' : 'Absen masuk', 'buka', 'absensi/absen', 'b2') + (pg.m ? `<span>Masuk ${pg.m}</span>` : '')
            : ''}${punya('dokter') ? btn('Tulis resep online', 'tulisResep', '', 'b2') : ''}</div>
            </section>
            <div class="lembar">
${uk ? '' : `<section class="tumpuk"><h2>Dari empat klinik ke apotek</h2>${peta()}</section>`}
${uk
            ? `<section class="tumpuk">
                  <div class="baris ujung">
                    <h2>Pasien hari ini</h2>
                    <div class="kunci"><span><i style="background:#fff;border-color:var(--biru)"></i>Menunggu dokter</span><span><i style="background:var(--emas);border:0"></i>Di lab, apotek, atau kasir</span><span><i style="background:var(--biru);border:0"></i>Selesai</span></div>
                  </div>${garisHari()}</section>`
            : punya('pemilik') ? `<section class="tumpuk"><h2>Hari ini</h2>${ringkasHari()}</section>${tiang14()}` : ''}${t.length
            ? `<section>
                  <div class="judulB">
                    <h2>Setelah itu</h2>${sisa.length > 4 ? btn(semua ? 'Ringkas' : `Semua (${sisa.length})`, 'set', 'kerja=' + (semua ? '' : 'semua'), 'b2 pas') : ''}</div>
                  <ul class="antri">${t.map(x => `<li>
                  <p><b class="tebal">${E(x.j)}</b><small>${E(x.ket)}</small></p><span class="w${x.u > 9e4 ? ' merah' : ''}">${x.w}</span>${btn(x.aksi, x.a, x.v, 'b2 pas')}</li>`)
                .join('')}</ul>
                </section>`
            : ''}</div>`;
    } };

document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.garisH .p,.peta [data-a]')) {
        e.preventDefault();
        e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
});

let lebarL = 0;

addEventListener('resize', () => {
    const w = $('kertas').clientWidth;
    if (aku() && S.hal === 'home' && w !== lebarL) {
        lebarL = w;
        gambar();
    }
});
