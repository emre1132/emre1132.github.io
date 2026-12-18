// Çoklu taraf / usul türü motoru.
// TC_MAHKEME_DOSYA_TAKIP services/kesinlesme.py içindeki hesapla_coklu_taraf'ın JS karşılığıdır.
// Uyum tools/uyum_testi.py ile Python motoruna karşı doğrulanır. calculateLastDayJS'e dayanır.

// ksParseFlexibleDate 31.02.2026 gibi olmayan tarihleri bir sonraki aya kaydırarak kabul eder;
// Python motoru bunları geçersiz sayar. Site her girişi bu katı kontrolden geçirir.
function ksParseStrict(str) {
  const d = ksParseFlexibleDate(str);
  if (!d) return null;
  const s = String(str).trim();
  let y, m, g;
  let r = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (r) { y = +r[1]; m = +r[2]; g = +r[3]; }
  else if ((r = s.match(/^(\d{1,2})[./\-\s](\d{1,2})[./\-\s](\d{4})$/))) { g = +r[1]; m = +r[2]; y = +r[3]; }
  else if (/^\d{8}$/.test(s)) { g = +s.slice(0, 2); m = +s.slice(2, 4); y = +s.slice(4); }
  else return null;
  return (d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === g) ? d : null;
}

const USUL_TURLERI = {
  gerekceli_karar: { etiket: "Gerekçeli Karar (istinaf / itiraz)", sure_value: 2, sure_birim: "hafta", dosya_tipi: "ceza",
    dayanak: "Gerekçeli kararın tebliğinden itibaren 2 hafta (CMK 273)" },
  basit_yargilama: { etiket: "Basit Yargılama Usulü", sure_value: 2, sure_birim: "hafta", dosya_tipi: "ceza",
    dayanak: "Basit yargılama hükmü: istinaf süresi 2 hafta varsayıldı (doğrulayınız)" },
  kisa_karar_tefhim: { etiket: "Kısa Karar / Tefhim (yüzüne karşı)", sure_value: 2, sure_birim: "hafta", dosya_tipi: "ceza",
    dayanak: "Hükmün açıklanmasından itibaren 2 hafta (CMK 273/1, 7188 s. K. ile değişik)" },
  hagb_itiraz: { etiket: "HAGB İtiraz", sure_value: 7, sure_birim: "gün", dosya_tipi: "ceza",
    dayanak: "HAGB kararına itiraz: tebliğden itibaren 7 gün (CMK 231/12, 268)" },
  sulh_ceza_itiraz: { etiket: "Sulh Ceza Hâkimliği Kararına İtiraz", sure_value: 7, sure_birim: "gün", dosya_tipi: "ceza",
    dayanak: "CMK 268/1: 7 gün" },
  temyiz_ceza: { etiket: "Temyiz (Ceza, istinaf kararı sonrası)", sure_value: 15, sure_birim: "gün", dosya_tipi: "ceza",
    dayanak: "CMK 291: 15 gün" },
  hukuk_istinaf: { etiket: "Hukuk İstinaf / Temyiz", sure_value: 2, sure_birim: "hafta", dosya_tipi: "hukuk",
    dayanak: "HMK 345 / 361: 2 hafta" },
  idari_istinaf: { etiket: "İdari Yargı İstinaf", sure_value: 30, sure_birim: "gün", dosya_tipi: "idari",
    dayanak: "İYUK 45: 30 gün" },
};
const VARSAYILAN_USUL = "gerekceli_karar";

const TEBLIG_TURLERI = {
  normal: { etiket: "Normal / Bizzat Tebliğ", ek_gun: 0 },
  tefhim: { etiket: "Tefhim (yüzüne karşı)", ek_gun: 0 },
  elektronik: { etiket: "Elektronik Tebligat (UYAP/e-Tebligat)", ek_gun: 5,
    dayanak: "7201 s. Tebligat K. md. 7/a: elektronik adrese ulaştığı tarihi izleyen 5. günün sonunda tebliğ" },
  yerine_gecen: { etiket: "Tebliğ Yerine Geçen (md. 21/2 – 35)", ek_gun: 15,
    dayanak: "Haber kâğıdı / MERNİS adresi: 15 gün sonra tebliğ" },
};
const VARSAYILAN_TEBLIG_TURU = "normal";

function hesaplaCokluTaraf(taraflar, usul = VARSAYILAN_USUL, sureValue = null, sureBirim = null, dosyaTipi = null) {
  const usulInfo = USUL_TURLERI[usul] || USUL_TURLERI[VARSAYILAN_USUL];
  const sv = (sureValue === null || sureValue === "") ? usulInfo.sure_value : parseInt(sureValue, 10);
  const sb = sureBirim || usulInfo.sure_birim;
  const dt = dosyaTipi || usulInfo.dosya_tipi;

  const satirlar = [];
  let enGec = null;
  (taraflar || []).forEach((t, i) => {
    const ad = String(t.ad || t.sifat || `Taraf ${i + 1}`);
    const satir = { ad, sifat: t.sifat || "" };
    if ([1, "1", true, "true"].includes(t.istinaf_mi)) {
      Object.assign(satir, { durum: "istinaf", mesaj: "İstinaf ediyor – süre takibi dışı" });
      satirlar.push(satir);
      return;
    }
    const ham = t.teblig_tarihi;
    if (!ham || !String(ham).trim()) {
      Object.assign(satir, { durum: "eksik", mesaj: "Tebliğ tarihi girilmedi" });
      satirlar.push(satir);
      return;
    }
    const tarih = ksParseStrict(String(ham).trim());
    if (!tarih) {
      Object.assign(satir, { durum: "hatali", mesaj: "Geçersiz tebliğ tarihi" });
      satirlar.push(satir);
      return;
    }
    const turKey = t.teblig_turu || VARSAYILAN_TEBLIG_TURU;
    const tur = TEBLIG_TURLERI[turKey] || TEBLIG_TURLERI[VARSAYILAN_TEBLIG_TURU];
    const ek = (t.ek_gun === undefined || t.ek_gun === null || t.ek_gun === "") ? tur.ek_gun : parseInt(t.ek_gun, 10);
    const gecerli = ksAddDays(tarih, ek);
    const res = calculateLastDayJS(ksToISODate(gecerli), sv, sb, dt);
    Object.assign(satir, {
      durum: "hesaplandi", teblig_tarihi: ksToISODate(tarih), teblig_turu: turKey, ek_gun: ek,
      gecerli_teblig: ksToISODate(gecerli), son_gun: res.son_gun, kesinlesme: res.kesinlesme,
      adli_tatil: Boolean(res.adli_tatil_extension_applied), dayanak: res.dayanak || [],
    });
    satirlar.push(satir);
    if (enGec === null || satir.kesinlesme > enGec.kesinlesme) enGec = satir;
  });

  const hesaplanan = satirlar.filter((s) => s.durum === "hesaplandi");
  hesaplanan.forEach((s) => { s.en_gec = s === enGec; });
  return {
    usul: USUL_TURLERI[usul] ? usul : VARSAYILAN_USUL,
    sure_value: sv, sure_birim: sb, dosya_tipi: dt,
    taraflar: satirlar,
    hesaplanan_taraf_sayisi: hesaplanan.length,
    eksik_taraf_sayisi: satirlar.filter((s) => s.durum === "eksik" || s.durum === "hatali").length,
    en_gec_taraf: enGec ? enGec.ad : "",
    en_gec_son_gun: enGec ? enGec.son_gun : "",
    dosya_kesinlesme_tarihi: enGec ? enGec.kesinlesme : "",
  };
}
