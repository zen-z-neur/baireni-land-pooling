/**
 * Nepal Official Land Area Conversion & Formatting Utility
 * Works in both Browser (window.NepalArea) and Node.js CommonJS (module.exports)
 *
 * Official Nepal Survey Department constants:
 * - 1 Ropani = 16 Aana = 64 Paisa = 256 Dam = 508.737047 sq.m.
 * - 1 Bigha  = 20 Kattha = 400 Dhur        = 6772.631616 sq.m.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NepalArea = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  var SQM_PER_ROPANI = 508.737047;
  var SQM_PER_AANA = SQM_PER_ROPANI / 16;
  var SQM_PER_PAISA = SQM_PER_ROPANI / 64;
  var SQM_PER_DAM = SQM_PER_ROPANI / 256;

  var SQM_PER_BIGHA = 6772.631616;
  var SQM_PER_KATTHA = SQM_PER_BIGHA / 20;
  var SQM_PER_DHUR = SQM_PER_BIGHA / 400;

  var NEPALI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];
  var ASCII_DIGITS_MAP = {
    '०': '0', '१': '1', '२': '2', '३': '3', '४': '4',
    '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
  };

  function toNepaliDigits(val) {
    if (val === null || val === undefined) return '';
    return String(val).replace(/[0-9]/g, function (d) {
      return NEPALI_DIGITS[Number(d)];
    });
  }

  function toAsciiDigits(val) {
    if (val === null || val === undefined) return '';
    return String(val).replace(/[०-९]/g, function (ch) {
      return ASCII_DIGITS_MAP[ch] || ch;
    });
  }

  function parseSqm(val) {
    if (typeof val === 'number') {
      return Number.isFinite(val) && val > 0 ? val : 0;
    }
    if (val === null || val === undefined) return 0;
    var normalized = toAsciiDigits(String(val))
      .replace(/,/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!normalized) return 0;
    var parsed = parseFloat(normalized);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }

  function formatNumber(val, decimals) {
    var n = Number(val);
    if (!Number.isFinite(n)) n = 0;
    var fixed = typeof decimals === 'number' ? n.toFixed(decimals) : String(n);
    var parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  function stripTrailingZeros(num) {
    var rounded = Math.round(num * 100) / 100;
    if (Math.abs(rounded - Math.round(rounded)) < 1e-9) {
      return String(Math.round(rounded));
    }
    return String(rounded);
  }

  function sqmToRapd(sqm) {
    var n = parseSqm(sqm);
    var totalDam = Math.round(n / SQM_PER_DAM);
    var r = Math.floor(totalDam / 256);
    var remAfterR = totalDam - r * 256;
    var a = Math.floor(remAfterR / 16);
    var remAfterA = remAfterR - a * 16;
    var p = Math.floor(remAfterA / 4);
    var d = remAfterA - p * 4;

    var en = r + '-' + a + '-' + p + '-' + d;
    var ne = toNepaliDigits(en);
    return { r: r, a: a, p: p, d: d, en: en, ne: ne };
  }

  function sqmToBkd(sqm) {
    var n = parseSqm(sqm);
    var totalDhur = Math.round((n / SQM_PER_DHUR) * 100) / 100;
    var b = Math.floor(totalDhur / 400);
    var remAfterB = totalDhur - b * 400;
    var k = Math.floor(remAfterB / 20);
    var d = Math.round((remAfterB - k * 20) * 100) / 100;

    if (d >= 20) {
      d = 0;
      k += 1;
    }
    if (k >= 20) {
      k = 0;
      b += 1;
    }

    var dStr = stripTrailingZeros(d);
    var en = b + '-' + k + '-' + dStr;
    var ne = toNepaliDigits(en);
    return { b: b, k: k, d: d, en: en, ne: ne };
  }

  function rapdToSqm(rapdStr) {
    if (!rapdStr) return 0;
    var clean = toAsciiDigits(String(rapdStr))
      .replace(/[^\d.\-/\s:,]+/g, ' ')
      .trim();
    if (!clean) return 0;
    var parts = clean.split(/[\-/\s:,]+/).filter(Boolean).map(parseFloat);
    var r = Number.isFinite(parts[0]) ? parts[0] : 0;
    var a = Number.isFinite(parts[1]) ? parts[1] : 0;
    var p = Number.isFinite(parts[2]) ? parts[2] : 0;
    var d = Number.isFinite(parts[3]) ? parts[3] : 0;
    var sqm = r * SQM_PER_ROPANI + a * SQM_PER_AANA + p * SQM_PER_PAISA + d * SQM_PER_DAM;
    return Math.round(sqm * 100) / 100;
  }

  function bkdToSqm(bkdStr) {
    if (!bkdStr) return 0;
    var clean = toAsciiDigits(String(bkdStr))
      .replace(/[^\d.\-/\s:,]+/g, ' ')
      .trim();
    if (!clean) return 0;
    var parts = clean.split(/[\-/\s:,]+/).filter(Boolean).map(parseFloat);
    var b = Number.isFinite(parts[0]) ? parts[0] : 0;
    var k = Number.isFinite(parts[1]) ? parts[1] : 0;
    var d = Number.isFinite(parts[2]) ? parts[2] : 0;
    var sqm = b * SQM_PER_BIGHA + k * SQM_PER_KATTHA + d * SQM_PER_DHUR;
    return Math.round(sqm * 100) / 100;
  }

  function formatArea(sqm, formatted, displayConfig, lang) {
    var cfg = displayConfig || {};
    var opts = formatted || {};
    var isNe = lang !== 'en';
    var n = parseSqm(sqm);

    var showSqm = cfg.show_area_sqm !== undefined ? Boolean(cfg.show_area_sqm) : true;
    var showRapd = cfg.show_area_rapd !== undefined ? Boolean(cfg.show_area_rapd) : true;
    var showBkd = cfg.show_area_bkd !== undefined ? Boolean(cfg.show_area_bkd) : false;

    var parts = [];

    if (showRapd) {
      var rapd = isNe ? (opts.rapd_ne || sqmToRapd(n).ne) : (opts.rapd_en || sqmToRapd(n).en);
      if (rapd) {
        var rapdClean = String(rapd).trim();
        var hasRopaniUnit = /रोपनी|ropani/i.test(rapdClean);
        parts.push(hasRopaniUnit ? rapdClean : (rapdClean + (isNe ? ' रोपनी' : ' Ropani')));
      }
    }

    if (showBkd) {
      var bkd = isNe ? (opts.bkd_ne || sqmToBkd(n).ne) : (opts.bkd_en || sqmToBkd(n).en);
      if (bkd) {
        var bkdClean = String(bkd).trim();
        var hasBighaUnit = /बिघा|bigha/i.test(bkdClean);
        parts.push(hasBighaUnit ? bkdClean : (bkdClean + (isNe ? ' बिघा' : ' Bigha')));
      }
    }

    if (showSqm) {
      var sqmFormatted = formatNumber(n, 2);
      parts.push(isNe ? (toNepaliDigits(sqmFormatted) + ' व.मि.') : (sqmFormatted + ' sq.m.'));
    }

    return parts.join(' | ');
  }

  return {
    SQM_PER_ROPANI: SQM_PER_ROPANI,
    SQM_PER_AANA: SQM_PER_AANA,
    SQM_PER_PAISA: SQM_PER_PAISA,
    SQM_PER_DAM: SQM_PER_DAM,
    SQM_PER_BIGHA: SQM_PER_BIGHA,
    SQM_PER_KATTHA: SQM_PER_KATTHA,
    SQM_PER_DHUR: SQM_PER_DHUR,
    toNepaliDigits: toNepaliDigits,
    toAsciiDigits: toAsciiDigits,
    parseSqm: parseSqm,
    sqmToRapd: sqmToRapd,
    sqmToBkd: sqmToBkd,
    rapdToSqm: rapdToSqm,
    bkdToSqm: bkdToSqm,
    formatArea: formatArea
  };
});
