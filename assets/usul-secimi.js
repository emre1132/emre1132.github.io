// Karar türü seçimi ve tatil verisi uyarısı.

function usulSeceneklerini(select, elleDahil) {
  const ops = Object.entries(USUL_TURLERI)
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
