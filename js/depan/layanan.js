/* Cincin layanan */

const lay = [
    [
        'Periksa dokter',
        'dokter',
        'Dokter mencatat keluhan, tanda vital, diagnosis, dan tindakan di rekam medis Anda.'
    ],
    ['Tebus resep', 'obat', 'Resep dari dokter langsung masuk ke apotek dan disiapkan apoteker.', 'Tanya apoteker', 'layanan-apotek.html#tanya'],
    ['Obat bebas', 'tas', 'Obat bebas bisa dipesan dari HP, lalu diambil di apotek atau diantar.', 'Beli obat bebas', 'layanan-apotek.html'],
    ['Surat rujukan', 'rujuk', 'Dibuat dokter bila Anda perlu dilanjutkan ke rumah sakit atau dokter spesialis.'],
    ['Surat sehat', 'sehat', 'Untuk keperluan kerja atau sekolah, dibuat setelah pemeriksaan.'],
    ['Surat sakit', 'sakit', 'Bernomor resmi dan siap cetak setelah pemeriksaan dokter.']
];

const c = $('cincin');
const R = 210;
const titik = k => [R * Math.sin(k * Math.PI / 3), -R * Math.cos(k * Math.PI / 3)];
const biji = $('biji');
let dipilih = 0;

c.insertAdjacentHTML('beforeend', lay.map(([n, i], k) => {
    const [x, y] = titik(k);
    return `<button type="button" class="${y < 0 ? 'at' : 'bw'}" style="left:${(x + 300) / 6}%;top:${(y + 320) / 6.4}%" aria-pressed="${!k}"><span class="simpul"><svg><use href="#hex"/></svg><svg class="ikon"><use href="#i-${i}"/></svg></span><span>${n}</span></button>`;
})
    .join(''));

const tmb = [...c.querySelectorAll('button')];

function buka(k) {
    const d = ((k - dipilih + 9) % 6) - 3;
    const lk = [];
    for (let j = 0; j <= Math.abs(d); j++) {
        const [x, y] = titik(dipilih + Math.sign(d) * j);
        lk.push({ transform: `translate(${x}px,${y}px)` });
    }
    if (lk.length > 1 && !tenang)
        biji.animate(lk, { duration: 230 * Math.abs(d) + 120, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
    biji.style.transform = lk.at(-1).transform;
    dipilih = k;
    tmb.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
    ubah($('u-judul'), lay[k][0]);
    ubah($('u-isi'), lay[k][2]);
    const ke = $('u-ke');
    ke.hidden = !lay[k][3];
    if (lay[k][3]) {
        ke.textContent = lay[k][3];
        ke.href = lay[k][4];
    }
}

tmb.forEach((b, k) => b.onclick = () => buka(k));
buka(0);
