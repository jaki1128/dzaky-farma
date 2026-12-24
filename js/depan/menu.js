/* Menu HP, dan bar alur yang menggantikan navigasi selama bagian alur dibaca */

const sempit = matchMedia('(max-width:1000px)');
const tm = $('menu');

const bukaMenu = v => {
    tm.setAttribute('aria-expanded', v);
    akar.classList.toggle('menuBuka', v);
};

tm.onclick = e => {
    e.stopPropagation();
    bukaMenu(tm.getAttribute('aria-expanded') !== 'true');
};

$('lembarMenu').onclick = e => {
    if (e.target.closest('a')) {
        bukaMenu(false);
        document.activeElement?.blur();
    }
};

document.addEventListener('click', e => {
    e.target.closest('#lembarMenu') || bukaMenu(false);
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && akar.classList.contains('menuBuka')) {
        bukaMenu(false);
        tm.focus();
    }
});

{
    const rl = $('lintasan');
    const kl = rl.parentElement;
    let ya = false;
    let posisiMenu = 0;
    const lihatAlur = () => {
        const v = sempit.matches && rl.getBoundingClientRect().top <= 112 && kl.getBoundingClientRect().bottom > rl.offsetHeight + 70;
        if (v !== ya) {
            ya = v;
            akar.classList.toggle('diAlur', v);
        }
        if (akar.classList.contains('menuBuka') && Math.abs(scrollY - posisiMenu) > 60)
            bukaMenu(false);
        else if (!akar.classList.contains('menuBuka'))
            posisiMenu = scrollY;
    };
    addEventListener('scroll', lihatAlur, { passive: true });
    addEventListener('resize', lihatAlur);
    lihatAlur();
}
