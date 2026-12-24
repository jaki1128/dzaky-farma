/* Efek kaca: pembiasan di tepi, hanya di Chrome dan sejenisnya. Browser lain cukup buram */

const akar = document.documentElement;
const bisaBias = /Chrome\//.test(navigator.userAgent);
const NS = 'http://www.w3.org/2000/svg';

const petaBias = (w, h, r, b) => {
    const s = .5;
    const c = document.createElement('canvas');
    const W = c.width = Math.max(2, Math.round(w * s));
    const H = c.height = Math.max(2, Math.round(h * s));
    const x = c.getContext('2d');
    const d = x.createImageData(W, H);
    for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
            const px = (i + .5) / s - w / 2;
            const py = (j + .5) / s - h / 2;
            const qx = Math.abs(px) - w / 2 + r;
            const qy = Math.abs(py) - h / 2 + r;
            const sudut = qx > 0 && qy > 0;
            const l = Math.hypot(qx, qy) || 1;
            const dl = -(sudut ? l - r : Math.max(qx, qy) - r);
            const nx = (sudut ? qx / l : qx > qy ? 1 : 0) * Math.sign(px);
            const ny = (sudut ? qy / l : qx > qy ? 0 : 1) * Math.sign(py);
            const p = dl < b ? (1 - Math.max(0, dl) / b) ** 2 : 0;
            const k = (j * W + i) * 4;
            d.data[k] = 128 - nx * p * 127;
            d.data[k + 1] = 128 - ny * p * 127;
            d.data[k + 2] = 128;
            d.data[k + 3] = 255;
        }
    x.putImageData(d, 0, 0);
    return c.toDataURL();
};

const pasangBias = (e, id, b, kuat) => {
    let f = $(id);
    if (!f) {
        const v = document.createElementNS(NS, 'svg');
        v.setAttribute('width', 0);
        v.setAttribute('height', 0);
        v.style.position = 'absolute';
        v.innerHTML = `<filter id="${id}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage result="p" preserveAspectRatio="none"/><feDisplacementMap in="SourceGraphic" in2="p" scale="${kuat}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
        document.body.prepend(v);
        f = $(id);
    }
    const g = f.querySelector('feImage');
    let lama = '';
    new ResizeObserver(() => {
        const w = e.offsetWidth;
        const h = e.offsetHeight;
        if (!w || !h || lama === w + 'x' + h)
            return;
        lama = w + 'x' + h;
        for (const n of [f, g])
            for (const [k, v] of [['x', 0], ['y', 0], ['width', w], ['height', h]])
                n.setAttribute(k, v);
        g.setAttribute('href', petaBias(w, h, Math.min(parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, h / 2), b));
        e.style.setProperty('--bias', `url(#${id})`);
    }).observe(e);
};

if (bisaBias) {
    pasangBias(document.querySelector('.kartuM'), 'bias-masuk', 40, 110);
    pasangBias($('samping'), 'bias-sisi', 30, 70);
}
