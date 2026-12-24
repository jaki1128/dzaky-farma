/* Garis di bagian atas mengikuti posisi map */

let pusat = [0, 0];
let besar = 1;
let strip = 50;
let lewatan = '';
const ukurJalur = document.createElementNS('http://www.w3.org/2000/svg', 'path');

function gambarGaris() {
    const W = atas.clientWidth;
    const H = atas.clientHeight;
    const sempit = W <= 1000;
    const x = map.offsetLeft;
    const w = map.offsetWidth;
    const letak = W <= 720 ? .2 : .5;
    const y = map.offsetTop + map.offsetHeight * letak;
    besar = W <= 720 ? .66 : .84;
    const rx = 124.5 * besar;
    const cx = W / 2;
    pusat = [cx, y - 79.4 * besar];
    strip = letak * 100;
    const a = cx - rx;
    const b = cx + rx;
    const k = sempit
        ? `M-20 ${y - 30}C${W * .08} ${y - 64} ${a - 36} ${y - 21} ${a} ${y}`
        : `M-20 ${y + 34}C${x * .45} ${y - 116} ${x * .9} ${y + 92} ${x + w * .16} ${y + 34}C${x + w * .16 + 84} ${y + 5} ${a - 64} ${y - 37} ${a} ${y}`;
    const n = sempit
        ? `M${b} ${y}C${b + 40} ${y - 26} ${W + 90} ${y + 40} ${W + 90} ${(y + H) / 2}S${W + 30} ${H - 128} ${W * .72} ${H - 96}S${W * .3} ${H - 60} -30 ${H - 138}`
        : `M${b} ${y}C${b + 60} ${y + 10} ${x + w * .8} ${y + 52} ${x + w} ${y - 22}S${W - 90} ${y - 92} ${W + 20} ${y - 6}`;
    kiri.setAttribute('d', k);
    kanan.setAttribute('d', n);
    tengah.setAttribute('d', `M${a} ${y}H${b}`);
    const d = `${k} L${b} ${y} ${n.slice(n.indexOf('C'))}`;
    if (d !== lewatan && !tenang) {
        lewatan = d;
        ukurJalur.setAttribute('d', d);
        const L = ukurJalur.getTotalLength();
        const kf = [];
        for (let i = 0; i <= 72; i++) {
            const p = ukurJalur.getPointAtLength(L * i / 72);
            kf.push({ transform: `translate3d(${(p.x - 10).toFixed(1)}px,${(p.y - 11).toFixed(1)}px,0)` });
        }
        jejak.getAnimations().forEach(a => a.cancel());
        jejak.animate(kf, { duration: 9000, iterations: 1 / 0 });
    }
    panggung.style.transform = `translate(${pusat[0]}px,${pusat[1]}px) scale(${besar})`;
}

gambarGaris();
