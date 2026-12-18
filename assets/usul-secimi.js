// Karar türü seçimi ve tatil verisi uyarısı.
// "Kısa karar / tefhim (7 gün)" ön ayarı sitede gösterilmez: 7188 s. Kanun'dan bu yana CMK 273/1 istinaf
// süresi 2 haftadır. Yüzüne karşı açıklanan hükümde "Gerekçeli karar" + "Tefhim" tebliğ türünü kullanın.
const SITEDE_GIZLI_USUL = ["kisa_karar_tefhim"];

function usulSeceneklerini(select, elleDahil) {
  const ops = Object.entries(USUL_TURLERI)
    .filter(([k]) => !SITEDE_GIZLI_USUL.includes(k))
    .map(([k, v]) => `<option value="${k}">${esc(v.etiket)} · ${v.sure_value} ${v.sure_birim}</option>`);
  if (elleDahil) ops.push(`<option value="elle">Süreyi elle gireceğim</option>`);
  select.innerHTML = ops.join("");
  select.value = VARSAYILAN_USUL;
}

function tatilVerisiUyarisi(iso) {
  const y = +String(iso).slice(0, 4), son = sonTatilYili();
  if (!son || (y >= 2024 && y < son)) return "";
  return `<p class="not uyari">${y < 2024 ? "2024 öncesi" : `${son} sonrası`} resmî tatiller bu araçta tanımlı değil.
    Hafta sonu ve adlî tatil yine hesaba katılır; dinî bayramları ayrıca kontrol edin.</p>`;
}
