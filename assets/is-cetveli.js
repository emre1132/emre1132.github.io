// Hâkim iş cetveli hesapları (Usul ve Esaslar m.4, 5, 9, 11).
// TEFTİŞ İŞ CETVEL domain/hesap.py içindeki yil_tablosu_kontrol, tablo_ozet, gorev_yeri_satiri,
// genel_toplam ve terfi_donemi_kontrol fonksiyonlarının JS karşılığıdır. Uyum tools/uyum_testi.py ile doğrulanır.
// Sonuçta null = formda "-".

const IC_SEVIYE = { OK: "OK", UYARI: "UYARI", HATA: "HATA" };

function icHesapToplam(s) { return s.devir + s.gelen + s.bozularak; }
function icHesapKalan(s) { return (s.toplam !== null ? s.toplam : icHesapToplam(s)) - s.aktarilarak - s.cikan; }

function icYilSatiri(r) {
  const n = (v) => (v === "" || v === undefined || v === null ? 0 : parseInt(v, 10));
  const o = (v) => (v === "" || v === undefined || v === null ? null : parseInt(v, 10));
  return { yil: parseInt(r.yil, 10), devir: n(r.devir), gelen: n(r.gelen), bozularak: n(r.bozularak),
    toplam: o(r.toplam), aktarilarak: n(r.aktarilarak), cikan: n(r.cikan), kalan: o(r.kalan) };
}

function icYilTablosuKontrol(satirlar, etiket = "ESAS", baslangicYil = null, bitisYil = null) {
  const sonuc = [];
  const s = [...satirlar].sort((a, b) => a.yil - b.yil);
  if (!s.length) return [{ kod: `${etiket}_BOS`, seviye: "HATA", mesaj: `${etiket}: tablo boş`, detay: [] }];
  const hatalar = [];
  for (const x of s) {
    if (x.toplam !== null && icHesapToplam(x) !== x.toplam)
      hatalar.push(`${x.yil}: Devir ${x.devir} + Gelen ${x.gelen} + Bozularak ${x.bozularak} = ${icHesapToplam(x)} ≠ Toplam ${x.toplam}`);
    if (x.kalan !== null && icHesapKalan(x) !== x.kalan)
      hatalar.push(`${x.yil}: Toplam − Aktarılarak ${x.aktarilarak} − Çıkan ${x.cikan} = ${icHesapKalan(x)} ≠ Kalan ${x.kalan}`);
  }
  for (let i = 0; i + 1 < s.length; i++) {
    const onceKalan = s[i].kalan !== null ? s[i].kalan : icHesapKalan(s[i]);
    if (onceKalan !== s[i + 1].devir) hatalar.push(`${s[i].yil} Kalan ${onceKalan} ≠ ${s[i + 1].yil} Devir ${s[i + 1].devir}`);
  }
  if (hatalar.length) sonuc.push({ kod: `${etiket}_SAGLAMA`, seviye: "HATA", mesaj: `${etiket}: sağlama tutmuyor`, detay: hatalar });
  else sonuc.push({ kod: `${etiket}_SAGLAMA`, seviye: "OK", mesaj: `${etiket}: yıl satırları ve devir zinciri tutarlı`, detay: [] });
  if (baslangicYil && bitisYil) {
    const var_ = new Set(s.map((x) => x.yil));
    const eksik = [];
    for (let y = baslangicYil; y <= bitisYil; y++) if (!var_.has(y)) eksik.push(y);
    if (eksik.length) sonuc.push({ kod: `${etiket}_EKSIK_YIL`, seviye: "UYARI", mesaj: `${etiket}: eksik yıl satırı: ${eksik.join(", ")}`, detay: [] });
  }
  return sonuc;
}

function icTabloOzet(satirlar) {
  const s = [...satirlar].sort((a, b) => a.yil - b.yil);
  const top = (k) => s.reduce((t, x) => t + x[k], 0);
  const devir = s[0].devir, son = s[s.length - 1];
  return { devir, gelen: top("gelen"), bozularak: top("bozularak"), toplam: devir + top("gelen") + top("bozularak"),
    aktarilarak: top("aktarilarak"), cikan: top("cikan"), kalan: son.kalan !== null ? son.kalan : icHesapKalan(son) };
}

// gy: { mahkeme, baslangic, bitis (ISO), senaryo: "TEK_HAKIM"|"ORTAK_1_2", parite: "TUM"|"TEK"|"CIFT",
//       sorguParite: "TUM"|"TEK"|"CIFT", devredildi: bool, baskaHakim: sayı, baskaHakimYaz: bool,
//       son6Ay: sayı|null, satirlar: [YilSatiri] }
function icGorevYeriSatiri(gy, denetimBitisIso) {
  if (!gy.satirlar || !gy.satirlar.length) throw new Error(`${gy.mahkeme}: Esas iş cetveli verisi yok`);
  const kontroller = icYilTablosuKontrol(gy.satirlar, "ESAS");
  const oz = icTabloOzet(gy.satirlar);
  const devir = oz.devir, gelen = oz.gelen + oz.bozularak, toplam = devir + gelen, cikarilan = oz.cikan, kalan = oz.kalan;
  if (toplam - cikarilan - oz.aktarilarak !== kalan)
    kontroller.push({ kod: "ESAS_C_D_KALAN", seviye: "HATA", mesaj: `C − D − Aktarılarak = ${toplam - cikarilan - oz.aktarilarak} ≠ Kalan ${kalan}`, detay: [] });
  else
    kontroller.push({ kod: "ESAS_C_D_KALAN", seviye: "OK", mesaj: `C ${toplam} − D ${cikarilan} − Aktarılarak ${oz.aktarilarak} = Kalan ${kalan}`, detay: [] });
  if (oz.aktarilarak)
    kontroller.push({ kod: "AKTARILARAK", seviye: "UYARI", mesaj: `Aktarılarak çıkan ${oz.aktarilarak} dosya var; açıklamada belirtilmeli`, detay: [] });

  const devredilen = gy.devredildi ? kalan : null;
  const formKalan = gy.devredildi ? null : kalan;
  const bh = gy.baskaHakim || 0;
  const baskaHakim = (gy.baskaHakimYaz !== false && bh) ? bh : null;

  let son6;
  if (gy.bitis < denetimBitisIso) son6 = null;
  else {
    son6 = (gy.son6Ay === "" || gy.son6Ay === undefined) ? null : gy.son6Ay;
    if (son6 === null) kontroller.push({ kod: "SON6AY_EKSIK", seviye: "UYARI", mesaj: "Son 6 ayda gelen değeri yok (dosya listesi yükleyin veya elle girin)", detay: [] });
  }

  const sorgu = gy.sorguParite || "TUM";
  if (gy.senaryo === "ORTAK_1_2") {
    if (gy.parite === "TUM") kontroller.push({ kod: "PARITE_SECIM", seviye: "HATA", mesaj: "1/2 mahkemede Tek veya Çift seçilmeli", detay: [] });
    else if (sorgu !== gy.parite) kontroller.push({ kod: "PARITE_SORGU", seviye: "HATA", mesaj: `Yüklenen UYAP sorgusu ${sorgu}, seçilen parite ${gy.parite}`, detay: [] });
  } else if (sorgu !== "TUM") {
    kontroller.push({ kod: "PARITE_SORGU", seviye: "HATA", mesaj: "Tek hâkimli mahkemede 'Tüm Dosyalar' sorgusu kullanılmalı", detay: [] });
  }

  let ad = (gy.mahkeme || "").trim();
  if (gy.senaryo === "ORTAK_1_2" && !ad.endsWith("1/2")) ad = `${ad} 1/2`;
  return { mahkeme: ad, baslangic: gy.baslangic, bitis: gy.bitis, devir, gelen, toplam, son_6_ay: son6,
    devredilen, baska_hakim: baskaHakim, bakilan_net: toplam, cikarilan_net: cikarilan, kalan: formKalan,
    gelen_yalin: oz.gelen, bozularak: oz.bozularak, aktarilarak: oz.aktarilarak, gercek_kalan: kalan, kontroller };
}

function icToplamOpt(arr) { const d = arr.filter((x) => x !== null && x !== undefined); return d.length ? d.reduce((a, b) => a + b, 0) : null; }

function icGenelToplam(satirlar) {
  if (!satirlar.length) throw new Error("Görev yeri yok");
  const s = [...satirlar].sort((a, b) => (a.baslangic < b.baslangic ? -1 : a.baslangic > b.baslangic ? 1 : 0));
  const sum = (k) => s.reduce((t, x) => t + x[k], 0);
  const g = { devir: sum("devir"), gelen: sum("gelen"), toplam: sum("toplam"),
    son_6_ay: icToplamOpt(s.map((x) => x.son_6_ay)), devredilen: icToplamOpt(s.map((x) => x.devredilen)),
    baska_hakim: icToplamOpt(s.map((x) => x.baska_hakim)), bakilan_net: sum("bakilan_net"),
    cikarilan_net: sum("cikarilan_net"), kalan: s[s.length - 1].kalan, kontroller: [] };
  const aktarilarak = sum("aktarilarak");
  const beklenen = g.bakilan_net - g.cikarilan_net - (g.devredilen || 0) - aktarilarak;
  const kalan = g.kalan !== null ? g.kalan : 0;
  if (beklenen === kalan)
    g.kontroller.push({ kod: "GENEL_SAGLAMA", seviye: "OK", detay: [],
      mesaj: `Bakılan ${g.bakilan_net} − Çıkarılan ${g.cikarilan_net} − Devredilen ${g.devredilen || 0}${aktarilarak ? ` − Aktarılarak ${aktarilarak}` : ""} = Kalan ${kalan}` });
  else
    g.kontroller.push({ kod: "GENEL_SAGLAMA", seviye: "HATA", detay: [], mesaj: `Genel toplam sağlaması tutmuyor: ${beklenen} ≠ Kalan ${kalan}` });
  if (g.devredilen && s.length > 1)
    g.kontroller.push({ kod: "CIFTE_SAYIM", seviye: "UYARI", detay: [],
      mesaj: "Bir görev yerinden yeni mahkemeye devredilen dosyalar yeni mahkemenin 'gelen'i içinde de sayılıyor olabilir (çifte sayım). Açıklamaya not eklemeyi değerlendirin." });
  return g;
}

const IC_TERFI = { "03-31": "NİSAN", "07-31": "AĞUSTOS", "11-30": "ARALIK" };
function icTerfiDonemiKontrol(basIso, bitIso) {
  if (basIso > bitIso) return { kod: "DONEM", seviye: "HATA", mesaj: "Başlangıç tarihi bitişten sonra", detay: [] };
  const k = bitIso.slice(5);
  if (IC_TERFI[k]) return { kod: "DONEM", seviye: "OK", mesaj: `Bitiş tarihi ${IC_TERFI[k]} terfi dönemi sonuna uygun`, detay: [] };
  return { kod: "DONEM", seviye: "UYARI", detay: [],
    mesaj: "Denetim aralığı resmî terfi dönemlerine (1 Nisan–31 Mart, 1 Ağustos–31 Temmuz, 1 Aralık–30 Kasım) oturmuyor" };
}
