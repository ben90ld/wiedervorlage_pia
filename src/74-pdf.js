/* Wiedervorlage – PDF-Erzeugung ohne Fremdbibliothek
 * Standardschriften Helvetica / Helvetica-Bold (WinAnsi), A4. Keine Einbettung von Schriftdateien nötig.
 * Zeichenbreiten aus den Adobe-Schriftmetriken (Zeichen 32–255, cp1252).
 */
(function (root) {
  'use strict';
  var WV = root.WV;
  var P = WV.pdf = {};
  var W = {
    F1: [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 0, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500],
    F2: [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 0, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556]
  };
  // cp1252-Sonderbereich 0x80–0x9F
  var CP = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88,
    0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93,
    0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B,
    0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F };

  // Text → Bytes (als Zeichenkette mit Codes 0–255)
  P.encode = function (str) {
    var s = String(str == null ? '' : str).normalize('NFC'), out = '';
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c < 32) c = 32;
      else if (c > 126 && c < 160) c = 63;
      else if (c > 255) c = CP[c] || 63;
      out += String.fromCharCode(c);
    }
    return out;
  };
  P.widthOf = function (str, font, size) {
    var e = P.encode(str), w = 0, t = W[font] || W.F1;
    for (var i = 0; i < e.length; i++) w += t[e.charCodeAt(i) - 32] || 500;
    return w * size / 1000;
  };
  // Zeilenumbruch; first: Breite der ersten Zeile (z. B. nach Patientenkürzel), rest: weitere Zeilen
  P.wrap = function (str, font, size, first, rest) {
    var words = String(str || '').split(/\s+/).filter(Boolean), lines = [], cur = '', max = first;
    words.forEach(function (wd) {
      var cand = cur ? cur + ' ' + wd : wd;
      if (P.widthOf(cand, font, size) <= max || !cur) {
        // überlanges Einzelwort hart umbrechen
        while (!cur && P.widthOf(cand, font, size) > max && cand.length > 1) {
          var k = cand.length;
          while (k > 1 && P.widthOf(cand.slice(0, k), font, size) > max) k--;
          lines.push(cand.slice(0, k)); cand = cand.slice(k); max = rest;
        }
        cur = cand;
      } else {
        lines.push(cur); cur = wd; max = rest;
      }
    });
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  };

  function num(n) { return (Math.round(n * 100) / 100).toString(); }
  function esc(s) { return P.encode(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'); }

  // Dokument mit Seiten; Koordinaten von oben links in Punkt (1 mm = 2,835 pt)
  P.Doc = function () {
    this.W = 595.28; this.H = 841.89; this.pages = []; this.cur = null;
  };
  P.Doc.prototype.addPage = function () { this.cur = []; this.pages.push(this.cur); return this.cur; };
  P.Doc.prototype.text = function (x, y, str, font, size, gray) {
    this.cur.push('BT /' + (font || 'F1') + ' ' + num(size) + ' Tf ' + num(gray || 0) + ' g ' + num(x) + ' ' + num(this.H - y) + ' Td (' + esc(str) + ') Tj ET');
  };
  P.Doc.prototype.line = function (x1, y1, x2, y2, width, gray) {
    this.cur.push('q ' + num(gray || 0) + ' G ' + num(width || 0.5) + ' w ' + num(x1) + ' ' + num(this.H - y1) + ' m ' + num(x2) + ' ' + num(this.H - y2) + ' l S Q');
  };
  P.Doc.prototype.rect = function (x, y, w, h, o) {
    o = o || {};
    var ops = 'q ';
    if (o.fill != null) ops += num(o.fill) + ' g ';
    if (o.stroke != null) ops += num(o.stroke) + ' G ' + num(o.width || 0.8) + ' w ';
    ops += num(x) + ' ' + num(this.H - y - h) + ' ' + num(w) + ' ' + num(h) + ' re ';
    ops += (o.fill != null && o.stroke != null) ? 'B' : (o.fill != null ? 'f' : 'S');
    this.cur.push(ops + ' Q');
  };
  P.Doc.prototype.star = function (cx, cy, r, gray) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      pts.push(num(cx + rr * Math.cos(a)) + ' ' + num(this.H - (cy + rr * Math.sin(a))));
    }
    this.cur.push('q ' + num(gray || 0) + ' g ' + pts[0] + ' m ' + pts.slice(1).join(' l ') + ' l h f Q');
  };

  // Ergebnis als Uint8Array
  P.Doc.prototype.build = function (title) {
    var objs = [], self = this;
    function add(s) { objs.push(s); return objs.length; }
    add('<< /Type /Catalog /Pages 2 0 R >>');
    add(null); // Seitenbaum, später
    var f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    var f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    var kids = [];
    this.pages.forEach(function (ops) {
      var content = ops.join('\n');
      var c = add('<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream');
      kids.push(add('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + num(self.W) + ' ' + num(self.H) + '] /Resources << /Font << /F1 ' + f1 + ' 0 R /F2 ' + f2 + ' 0 R >> >> /Contents ' + c + ' 0 R >>'));
    });
    objs[1] = '<< /Type /Pages /Kids [' + kids.map(function (k) { return k + ' 0 R'; }).join(' ') + '] /Count ' + kids.length + ' >>';
    // Metadaten in UTF-16BE (PDFDocEncoding kennt z. B. den Gedankenstrich anders als WinAnsi)
    function utf16(str) {
      var hx = 'FEFF', s2 = String(str).normalize('NFC');
      for (var k = 0; k < s2.length; k++) hx += ('000' + s2.charCodeAt(k).toString(16).toUpperCase()).slice(-4);
      return '<' + hx + '>';
    }
    var info = add('<< /Title ' + utf16(title || 'Wiedervorlage') + ' /Producer ' + utf16('Wiedervorlage ' + WV.VERSION) + ' >>');
    var out = '%PDF-1.4\n%' + String.fromCharCode(226, 227, 207, 211) + '\n', offsets = [];
    objs.forEach(function (o, i) { offsets.push(out.length); out += (i + 1) + ' 0 obj\n' + o + '\nendobj\n'; });
    var xref = out.length;
    out += 'xref\n0 ' + (objs.length + 1) + '\n0000000000 65535 f \n';
    offsets.forEach(function (o) { out += ('0000000000' + o).slice(-10) + ' 00000 n \n'; });
    out += 'trailer\n<< /Size ' + (objs.length + 1) + ' /Root 1 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    var bytes = new Uint8Array(out.length);
    for (var j = 0; j < out.length; j++) bytes[j] = out.charCodeAt(j) & 255;
    return bytes;
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
