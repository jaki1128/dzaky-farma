/* Isian tetap ada bila halaman diperbarui saat sedang dibuka */

const hot = self.claude?.hot;

hot?.snapshot?.(() => ({
    nama: $('nama').value,
    wa: $('wa').value,
    kode: $('kode').value,
    hari: document.querySelector('[name=hari]:checked').value,
    terdaftar,
    depan,
    dipilih
}));

hot?.ready?.(d => {
    if (!d || d.nama === undefined)
        return;
    $('nama').value = d.nama;
    tulis('t-nama', d.nama.trim(), 'Nama Anda');
    $('wa').value = d.wa;
    $('kode').value = d.kode;
    $('hari' + d.hari).checked = true;
    pilihHari();
    if (d.terdaftar) {
        catat(d.nama.trim());
        nomor();
    }
    pilih(d.depan);
    buka(d.dipilih);
});
