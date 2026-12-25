/* Fungsi yang dipakai beberapa halaman */

const pegKu = () => S.peg.findIndex(p => p.n === aku().n);
const lihatRm = u => !unitKu() || S.rmBersama || (u || 'umum') === unitKu();
const pasienU = () => S.pasien.filter(p => !unitKu() || S.rmBersama || S.kunj.some(k => k.p === p.id && lihatRm(k.unit)) || S.lalu.some(l => l[0] === p.id && lihatRm(l[5])) || S.kamar.some(b => b.p === p.id && lihatRm(b.unit)));

PANEL.kunj = v => {
    const k = Kj(v);
    const p = Pz(k.p);
    const A1 = {
        tunggu: ['rj', 'Buka pemeriksaan', 'keRj'],
        periksa: ['rj', 'Buka pemeriksaan', 'keRj'],
        lab: ['lab', 'Isi hasil lab', 'buka', 'lab'],
        obat: ['resep', 'Siapkan obat', 'keResep'],
        kasir: ['kasir', 'Terima pembayaran', 'keKasir']
    }[k.st];
    return [
        E(p.nama),
        `<div class="nm">${av(p.nama)}<span>${k.no}, ${p.jk === 'P' ? 'perempuan' : 'laki-laki'}, ${usia(p)}<br><span class="redup kecil">RM ${E(p.rm)}, ${E(jm(k))}</span></span></div>${p.alergi.length ? `<div>${alergi(p)}</div>` : ''}${tahap(k)}<div class="baris">${A1 && boleh(A1[0]) && (!punya('dokter') || milikku(k)) ? btn(A1[1], A1[2], A1[3] || k.id) : ''}${boleh('erm') ? btn('Buka rekam medis', 'keErm', p.id, 'b2') : ''}${k.resep.length && k.st !== 'periksa' && (boleh('resep') || boleh('dx')) ? btn('Lihat resep', 'lihatResep', k.id, 'b2') : ''}</div>${boleh('daftar') ? kotakWa('kunj', k.id) : ''}${dafis([
            ['Klinik', Un(k.unit).n],
            ['Dokter', E(k.dok)],
            ['Keluhan', E(k.kel) || 'Belum dicatat'],
            ['Lahir', lahirP(p)],
            ['Alamat', E(p.alamat) || 'Belum diisi'],
            k.jauh ? ['Ditulis', `${pukul(k.t)} dari luar klinik`] : ['Datang', `${pukul(k.t)} lewat ${k.asal.toLowerCase()}`],
            k.dx && ['Diagnosis', dx(k.dx)],
            k.resep.length && ['Resep', E(k.resep.map(r => Ob(r[0]).n).join(', '))],
            ['Tagihan sementara', rp(total(k))]
        ])}`
    ];
};
