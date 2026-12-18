// Bu dosya tools/motoru_al.py ile üretilir; elle düzenlemeyin.
// Kaynak: TC_MAHKEME_DOSYA_TAKIP static/app/07_kesinlesme.js (motor bölümü) ve services/tatil_verisi.py
window.RESMI_TATIL_VERISI = {"resmi": [["2024-01-01", "2024-01-01"], ["2024-04-10", "2024-04-12"], ["2024-04-23", "2024-04-23"], ["2024-05-01", "2024-05-01"], ["2024-05-19", "2024-05-19"], ["2024-06-16", "2024-06-19"], ["2024-07-15", "2024-07-15"], ["2024-08-30", "2024-08-30"], ["2024-10-29", "2024-10-29"], ["2025-01-01", "2025-01-01"], ["2025-03-30", "2025-04-01"], ["2025-04-23", "2025-04-23"], ["2025-05-01", "2025-05-01"], ["2025-05-19", "2025-05-19"], ["2025-06-06", "2025-06-09"], ["2025-07-15", "2025-07-15"], ["2025-08-30", "2025-08-30"], ["2025-10-29", "2025-10-29"], ["2026-01-01", "2026-01-01"], ["2026-03-20", "2026-03-22"], ["2026-04-23", "2026-04-23"], ["2026-05-01", "2026-05-01"], ["2026-05-19", "2026-05-19"], ["2026-05-27", "2026-05-30"], ["2026-07-15", "2026-07-15"], ["2026-08-30", "2026-08-30"], ["2026-10-29", "2026-10-29"], ["2027-01-01", "2027-01-01"], ["2027-03-09", "2027-03-11"], ["2027-04-23", "2027-04-23"], ["2027-05-01", "2027-05-01"], ["2027-05-16", "2027-05-19"], ["2027-07-15", "2027-07-15"], ["2027-08-30", "2027-08-30"], ["2027-10-29", "2027-10-29"], ["2028-01-01", "2028-01-01"], ["2028-02-26", "2028-02-28"], ["2028-04-23", "2028-04-23"], ["2028-05-01", "2028-05-01"], ["2028-05-05", "2028-05-08"], ["2028-05-19", "2028-05-19"], ["2028-07-15", "2028-07-15"], ["2028-08-30", "2028-08-30"], ["2028-10-29", "2028-10-29"], ["2029-01-01", "2029-01-01"], ["2029-02-14", "2029-02-16"], ["2029-04-23", "2029-04-23"], ["2029-04-24", "2029-04-27"], ["2029-05-01", "2029-05-01"], ["2029-05-19", "2029-05-19"], ["2029-07-15", "2029-07-15"], ["2029-08-30", "2029-08-30"], ["2029-10-29", "2029-10-29"], ["2030-01-01", "2030-01-01"], ["2030-02-04", "2030-02-06"], ["2030-04-13", "2030-04-16"], ["2030-04-23", "2030-04-23"], ["2030-05-01", "2030-05-01"], ["2030-05-19", "2030-05-19"], ["2030-07-15", "2030-07-15"], ["2030-08-30", "2030-08-30"], ["2030-10-29", "2030-10-29"], ["2031-01-01", "2031-01-01"], ["2031-01-24", "2031-01-26"], ["2031-04-02", "2031-04-05"], ["2031-04-23", "2031-04-23"], ["2031-05-01", "2031-05-01"], ["2031-05-19", "2031-05-19"], ["2031-07-15", "2031-07-15"], ["2031-08-30", "2031-08-30"], ["2031-10-29", "2031-10-29"], ["2032-01-01", "2032-01-01"], ["2032-01-14", "2032-01-16"], ["2032-03-22", "2032-03-25"], ["2032-04-23", "2032-04-23"], ["2032-05-01", "2032-05-01"], ["2032-05-19", "2032-05-19"], ["2032-07-15", "2032-07-15"], ["2032-08-30", "2032-08-30"], ["2032-10-29", "2032-10-29"], ["2033-01-01", "2033-01-04"], ["2033-03-11", "2033-03-14"], ["2033-04-23", "2033-04-23"], ["2033-05-01", "2033-05-01"], ["2033-05-19", "2033-05-19"], ["2033-07-15", "2033-07-15"], ["2033-08-30", "2033-08-30"], ["2033-10-29", "2033-10-29"], ["2033-12-23", "2033-12-25"], ["2034-01-01", "2034-01-01"], ["2034-03-01", "2034-03-04"], ["2034-04-23", "2034-04-23"], ["2034-05-01", "2034-05-01"], ["2034-05-19", "2034-05-19"], ["2034-07-15", "2034-07-15"], ["2034-08-30", "2034-08-30"], ["2034-10-29", "2034-10-29"], ["2034-12-12", "2034-12-14"], ["2035-01-01", "2035-01-01"], ["2035-02-18", "2035-02-21"], ["2035-04-23", "2035-04-23"], ["2035-05-01", "2035-05-01"], ["2035-05-19", "2035-05-19"], ["2035-07-15", "2035-07-15"], ["2035-08-30", "2035-08-30"], ["2035-10-29", "2035-10-29"], ["2035-12-01", "2035-12-03"]], "son_yil": 2035};

// ==================== KESİNLEŞME HESAPLAMA MOTORU (JS CLIENT-SIDE) ====================
// Veri kaynağı: services/tatil_verisi.py (tek kaynak). index.html içinde app.js'den önce
// yüklenen /veri/resmi_tatiller.js dosyası window.RESMI_TATIL_VERISI nesnesini tanımlar.
const FIXED_RESMI_TATILLER_JS = ((typeof window !== 'undefined' && window.RESMI_TATIL_VERISI) || {}).resmi || [];

function ksParseFlexibleDate(str) {
    if (!str) return null;
    str = String(str).trim();
    // YYYY-MM-DD
    let m = str.match(/^(\d{4})[-/\.](\d{1,2})[-/\.](\d{1,2})$/);
    if (m) {
        let d = new Date(parseInt(m[1]), parseInt(m[2]) - 1, parseInt(m[3]));
        if (!isNaN(d.getTime())) return d;
    }
    // DD.MM.YYYY veya DD/MM/YYYY
    m = str.match(/^(\d{1,2})[\./\-\s](\d{1,2})[\./\-\s](\d{4})$/);
    if (m) {
        let d = new Date(parseInt(m[3]), parseInt(m[2]) - 1, parseInt(m[1]));
        if (!isNaN(d.getTime())) return d;
    }
    // DDMMYYYY (8 hane)
    if (str.length === 8 && /^\d+$/.test(str)) {
        let da = parseInt(str.substring(0, 2), 10);
        let mo = parseInt(str.substring(2, 4), 10);
        let y = parseInt(str.substring(4, 8), 10);
        let d = new Date(y, mo - 1, da);
        if (!isNaN(d.getTime())) return d;
    }
    return null;
}

function ksToISODate(d) {
    let y = d.getFullYear();
    let m = String(d.getMonth() + 1).padStart(2, '0');
    let da = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${da}`;
}

function ksToDMY(d) {
    let y = d.getFullYear();
    let m = String(d.getMonth() + 1).padStart(2, '0');
    let da = String(d.getDate()).padStart(2, '0');
    return `${da}/${m}/${y}`;
}

const KS_GUN_ISIMLERI = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

function ksAddDays(d, days) {
    let r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    r.setDate(r.getDate() + days);
    return r;
}

function ksIsWeekend(d) {
    let day = d.getDay();
    return day === 0 || day === 6;
}

function ksInAdliTatil(d) {
    let y = d.getFullYear();
    let s = new Date(y, 6, 20); // 20 Temmuz
    let e = new Date(y, 7, 31); // 31 Ağustos
    if (d >= s && d <= e) return [s, e];
    return null;
}

function ksIsResmiTatil(d) {
    let dStr = ksToISODate(d);
    return FIXED_RESMI_TATILLER_JS.some(([s, e]) => dStr >= s && dStr <= e);
}

function ksIsYarimTatil(d) {
    if (d.getMonth() === 9 && d.getDate() === 28) return true; // 28 Ekim
    let next = ksAddDays(d, 1);
    let nextStr = ksToISODate(next);
    for (let [s, e] of FIXED_RESMI_TATILLER_JS) {
        if (nextStr >= s && nextStr <= e) {
            let diffDays = (new Date(e).getTime() - new Date(s).getTime()) / 86400000;
            if (diffDays >= 2 && nextStr === s && !ksIsResmiTatil(d)) return true;
        }
    }
    let n1 = ksAddDays(d, 1);
    let n2 = ksAddDays(d, 2);
    let n3 = ksAddDays(d, 3);
    return ksIsResmiTatil(n1) && ksIsResmiTatil(n2) && ksIsResmiTatil(n3) && !ksIsResmiTatil(d);
}

function ksGetHolidayName(d) {
    if (d.getDay() === 6) return 'Cumartesi';
    if (d.getDay() === 0) return 'Pazar';
    let mo = d.getMonth() + 1;
    let da = d.getDate();
    if (mo === 10 && da === 28) return '28 Ekim Cumhuriyet Bayramı Arefesi';
    if (mo === 10 && da === 29) return '29 Ekim Cumhuriyet Bayramı';
    if (mo === 1 && da === 1) return 'Yılbaşı';
    if (mo === 4 && da === 23) return '23 Nisan Ulusal Egemenlik ve Çocuk Bayramı';
    if (mo === 5 && da === 1) return '1 Mayıs Emek ve Dayanışma Günü';
    if (mo === 5 && da === 19) return "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı";
    if (mo === 7 && da === 15) return '15 Temmuz Demokrasi ve Milli Birlik Günü';
    if (mo === 8 && da === 30) return '30 Ağustos Zafer Bayramı';
    if (ksIsYarimTatil(d)) {
        return ksIsResmiTatil(ksAddDays(d, 4)) ? 'Kurban Bayramı Arefesi' : 'Ramazan Bayramı Arefesi';
    }
    if (ksIsResmiTatil(d)) return 'Resmi Tatil';
    return 'Tatil';
}

function calculateLastDayJS(tebligRaw, sureValue = 2, sureBirim = 'hafta', dosyaTipi = 'ceza') {
    let tebligDate = ksParseFlexibleDate(tebligRaw);
    if (!tebligDate) throw new Error('Geçerli bir tebliğ tarihi girilmelidir.');

    sureValue = parseInt(sureValue, 10);
    if (isNaN(sureValue) || sureValue <= 0) throw new Error('Süre pozitif bir tam sayı olmalıdır.');

    dosyaTipi = String(dosyaTipi).toLowerCase().trim();
    sureBirim = String(sureBirim).toLowerCase().trim();

    let originalTeblig = tebligDate;
    let adliRange = ksInAdliTatil(tebligDate);
    let startCountDate;
    let kronoloji = [];

    if (adliRange) {
        startCountDate = new Date(tebligDate.getFullYear(), 8, 1); // 1 Eylül
        kronoloji.push(`Tebliğ tarihi ${ksToDMY(originalTeblig)} adlî tatil içinde bulundu -> hesaplama başlangıcı 01.09.${tebligDate.getFullYear()}`);
    } else {
        startCountDate = tebligDate;
        kronoloji.push(`Tebliğ tarihi: ${ksToDMY(originalTeblig)} (normal) -> hesaplama başlangıcı = ${ksToDMY(startCountDate)}`);
    }

    let sonGun;
    if (['hafta', 'haftalar', 'hafta(s)'].includes(sureBirim)) {
        sonGun = ksAddDays(startCountDate, sureValue * 7);
        kronoloji.push(`Süre: ${sureValue} hafta -> son gün = başlangıç + ${sureValue} hafta = ${ksToDMY(sonGun)}`);
    } else if (['gun', 'gün', 'guns', 'gunler'].includes(sureBirim)) {
        // Python motoruyla (657.com.tr uyumlu) aynı: esas alınan tebliğ (adli tatilde 1 Eylül) + süre günü.
        if (adliRange) {
            kronoloji.push(`Tebliğ adli tatilde. Esas alınan tebliğ tarihi ${ksToDMY(startCountDate)} olarak kabul edildi.`);
        }
        sonGun = ksAddDays(startCountDate, sureValue);
        kronoloji.push(`Süre: ${sureValue} gün -> esas alınan tebliğ = ${ksToDMY(startCountDate)}, son gün = ${ksToDMY(sonGun)}`);
    } else if (['ay', 'month', 'aylar'].includes(sureBirim)) {
        let m = startCountDate.getMonth() + sureValue;
        let y = startCountDate.getFullYear() + Math.floor(m / 12);
        m = m % 12;
        let maxDays = new Date(y, m + 1, 0).getDate();
        let da = Math.min(startCountDate.getDate(), maxDays);
        sonGun = new Date(y, m, da);
        kronoloji.push(`Süre: ${sureValue} ay -> son gün = başlangıç + ${sureValue} ay = ${ksToDMY(sonGun)}`);
    } else {
        throw new Error('Süre birimi hafta, gün veya ay olmalıdır.');
    }

    let dayanak = [];
    let dtypeDesc = dosyaTipi.charAt(0).toUpperCase() + dosyaTipi.slice(1);
    if (dosyaTipi === 'ceza') dtypeDesc += ' (CMK 39/4)';
    else if (dosyaTipi === 'idari') dtypeDesc += ' (İYUK 8/3)';
    else dtypeDesc += ' (HMK 93/1)';
    dayanak.push(`Uygulanan varsayımlar: Dosya tipi: ${dtypeDesc}; Süre: ${sureValue} ${sureBirim}`);

    let initialSonGun = sonGun;
    let isWeekendOnSonGun = ksIsWeekend(initialSonGun);
    let isResmiTatilOnSonGun = ksIsResmiTatil(initialSonGun);

    // 1) Tatil / hafta sonu uzatması
    let sonGunAdjusted = sonGun;
    let tatilDurumlari = [];
    while (true) {
        let hName = ksGetHolidayName(sonGunAdjusted);
        let isYarim = ksIsYarimTatil(sonGunAdjusted);
        let isTam = ksIsResmiTatil(sonGunAdjusted) || ksIsWeekend(sonGunAdjusted);
        if (isYarim) {
            tatilDurumlari.push(`${ksToDMY(sonGunAdjusted)} tarihi ${hName} günü yarım gün Resmi Tatil ise de, Yargıtay Ceza Genel Kurulu'nun 22.06.2022 tarih ve 2020/255 E., 2022/365 K. sayılı ilamı uyarınca süre tatilin bitimine UZAR.`);
            sonGunAdjusted = ksAddDays(sonGunAdjusted, 1);
        } else if (isTam) {
            let maddeRef = dosyaTipi === 'ceza' ? 'CMK Madde 39/4' : (dosyaTipi === 'idari' ? 'İYUK Madde 8/3' : 'HMK Madde 93/1');
            tatilDurumlari.push(`${ksToDMY(sonGunAdjusted)} günü ${hName} günü olduğundan, ${maddeRef} uyarınca 'Son gün bir tatile rastlarsa süre, tatilin ertesi günü biter'.`);
            sonGunAdjusted = ksAddDays(sonGunAdjusted, 1);
        } else {
            break;
        }
    }

    if (tatilDurumlari.length > 0) {
        dayanak.push(...tatilDurumlari);
        sonGun = sonGunAdjusted;
    }

    // 2) Adlî tatil uzatması
    let adliRangeOnEnd = ksInAdliTatil(sonGun);
    let adliExtensionApplied = Boolean(adliRangeOnEnd);
    if (adliRangeOnEnd) {
        let [s, e] = adliRangeOnEnd;
        let adjustedEnd;
        if (dosyaTipi === 'ceza') {
            adjustedEnd = ksAddDays(e, 3);
            dayanak.push(`Son gün (${ksToDMY(sonGun)}) adlî tatil içindedir (${ksToDMY(s)} - ${ksToDMY(e)}) -> Ceza dosyası: tatil bitimini izleyen 3. gün = ${ksToDMY(adjustedEnd)} (CMK 331/4 uygulanmıştır)`);
            sonGun = adjustedEnd;
        } else if (dosyaTipi === 'idari') {
            adjustedEnd = ksAddDays(e, 7);
            dayanak.push(`Son gün (${ksToDMY(sonGun)}) adlî tatil içindedir (${ksToDMY(s)} - ${ksToDMY(e)}) -> İdari dosya: tatil bitimini izleyen 1 hafta (7 gün) = ${ksToDMY(adjustedEnd)} (İYUK 61 -> HMK 104/1)`);
            sonGun = adjustedEnd;
        } else {
            adjustedEnd = ksAddDays(e, 7);
            dayanak.push(`Son gün (${ksToDMY(sonGun)}) adlî tatil içindedir (${ksToDMY(s)} - ${ksToDMY(e)}) -> Hukuk dosyası: tatil bitimini izleyen 1 hafta = ${ksToDMY(adjustedEnd)} (HMK 104/1 uygulanmıştır)`);
            sonGun = adjustedEnd;
        }

        // 3) Adli tatil sonrası kontrol
        let postDurumlari = [];
        sonGunAdjusted = sonGun;
        while (true) {
            let hName = ksGetHolidayName(sonGunAdjusted);
            let isYarim = ksIsYarimTatil(sonGunAdjusted);
            let isTam = ksIsResmiTatil(sonGunAdjusted) || ksIsWeekend(sonGunAdjusted);
            if (isYarim) {
                postDurumlari.push(`${ksToDMY(sonGunAdjusted)} tarihi ${hName} günü yarım gün Resmi Tatil ise de, Yargıtay Ceza Genel Kurulu'nun 22.06.2022 tarih ve 2020/255 E., 2022/365 K. sayılı ilamı uyarınca süre tatilin bitimine UZAR.`);
                sonGunAdjusted = ksAddDays(sonGunAdjusted, 1);
            } else if (isTam) {
                let maddeRef = dosyaTipi === 'ceza' ? 'CMK Madde 39/4' : (dosyaTipi === 'idari' ? 'İYUK Madde 8/3' : 'HMK Madde 93/1');
                postDurumlari.push(`${ksToDMY(sonGunAdjusted)} günü ${hName} günü olduğundan, ${maddeRef} uyarınca 'Son gün bir tatile rastlarsa süre, tatilin ertesi günü biter'.`);
                sonGunAdjusted = ksAddDays(sonGunAdjusted, 1);
            } else {
                break;
            }
        }
        if (postDurumlari.length > 0) {
            dayanak.push(...postDurumlari);
            sonGun = sonGunAdjusted;
        }
    }

    let kesinlesme = ksAddDays(sonGun, 1);
    kronoloji.push(`Son gün (nihai): ${ksToDMY(sonGun)}`);
    kronoloji.push(`Kesinleşme tarihi = son gün + 1 = ${ksToDMY(kesinlesme)}`);

    let isTebligTatil = ksIsResmiTatil(originalTeblig) || ksIsWeekend(originalTeblig) || Boolean(ksInAdliTatil(originalTeblig));

    return {
        success: true,
        kronoloji,
        dayanak,
        son_gun: ksToISODate(sonGun),
        kesinlesme: ksToISODate(kesinlesme),
        son_gun_formatli: `${ksToDMY(sonGun)} (${KS_GUN_ISIMLERI[sonGun.getDay()]})`,
        kesinlesme_formatli: `${ksToDMY(kesinlesme)} (${KS_GUN_ISIMLERI[kesinlesme.getDay()]})`,
        orijinal_teblig: ksToISODate(originalTeblig),
        orijinal_teblig_formatli: `${ksToDMY(originalTeblig)} (${KS_GUN_ISIMLERI[originalTeblig.getDay()]})`,
        initial_son_gun: ksToISODate(initialSonGun),
        is_weekend_on_son_gun: isWeekendOnSonGun,
        is_resmi_tatil_on_son_gun: isResmiTatilOnSonGun,
        teblig_tatil_mi: isTebligTatil,
        adli_tatil_checked: true,
        adli_tatil_extension_applied: adliExtensionApplied,
        is_valid: true,
        sure_value: sureValue,
        sure_birim: sureBirim,
        dosya_tipi: dosyaTipi
    };
}
