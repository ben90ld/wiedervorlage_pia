/* Wiedervorlage – Tagesliste / Gesamtliste als PDF (zum Ausdrucken, Abhaken und handschriftlichen Ergänzen) */
(function (root) {
  'use strict';
  var WV = root.WV, D = WV.dates, M = WV.model, P = WV.pdf;
  var L = WV.printList = {};
  var WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];

  var MARGIN = 42, TOP = 40, BOTTOM_LIMIT = 52;

  function longDate(s) { return WEEKDAYS[D.weekday(s)] + ', ' + D.fmt(s); }

  // Daten wie in der Übersicht (ohne Filter/Suche), Reihenfolge inkl. eigener Positionen
  L.collect = function (state, kind) {
    var today = D.today();
    var view = M.buildView(Array.from(state.tasks.values()), Array.from(state.patients.values()), state.local, { today: today });
    var today_ = view.sections.today.concat(view.sections.todayLong);
    var sections = kind === 'today'
      ? [{ title: 'Heute & überfällig', items: today_ }]
      : [
        { title: 'Heute & überfällig', items: today_ },
        { title: 'Nächste 7 Tage', items: view.sections.week },
        { title: 'Später', items: view.sections.later },
        { title: 'Wiedervorlage unbekannt', items: view.sections.nodate }
      ].filter(function (s, i) { return i === 0 || s.items.length; });
    var count = 0;
    sections.forEach(function (s) { count += s.items.length; });
    return { today: today, view: view, sections: sections, count: count };
  };

  // opts: { patients: true, notes: false, lines: 0|1|2 }
  L.build = function (state, kind, opts) {
    opts = opts || {};
    var data = L.collect(state, kind);
    var doc = new P.Doc();
    var Wd = doc.W, H = doc.H, CW = Wd - 2 * MARGIN;
    var title = kind === 'today' ? 'Tagesliste' : 'Gesamtliste';
    var y = 0, pageNo = 0;
    var c = data.view.counts;

    function header() {
      doc.addPage(); pageNo++;
      doc.text(MARGIN, TOP + 8, title + (pageNo > 1 ? ' (Fortsetzung)' : ''), 'F2', 16, 0);
      var dt = longDate(data.today);
      doc.text(Wd - MARGIN - P.widthOf(dt, 'F1', 10), TOP + 8, dt, 'F1', 10, 0.15);
      if (pageNo === 1) {
        var sub = 'Wiedervorlage · ' + c.overdue + ' überfällig · ' + c.dueToday + ' heute fällig · ' + c.open + ' offen gesamt';
        doc.text(MARGIN, TOP + 24, sub, 'F1', 9, 0.35);
        doc.line(MARGIN, TOP + 32, Wd - MARGIN, TOP + 32, 0.8, 0.55);
        y = TOP + 48;
      } else {
        doc.line(MARGIN, TOP + 16, Wd - MARGIN, TOP + 16, 0.8, 0.55);
        y = TOP + 32;
      }
    }
    function ensure(h) { if (y + h > H - BOTTOM_LIMIT) header(); }

    // Eine Aufgabe vorbereiten (Höhe berechnen), dann zeichnen
    function prepare(it) {
      var v = it.task.v, cls = it.cls;
      var imp = M.importance(v), eff = M.effort(v);
      var pat = opts.patients !== false && it.patient ? it.patient : '';
      var prefixW = imp * 11 + (imp ? 3 : 0) + (eff ? 16 : 0) + (pat ? P.widthOf(pat, 'F2', 10.5) + 7 : 0);
      var textX = MARGIN + 18, textW = CW - 18;
      var lines = P.wrap(v.title, 'F1', 10.5, Math.max(60, textW - prefixW), textW);
      var rec = D.relRecall(v.recall, data.today) + (cls.dR !== null && cls.dR < 0 ? ' (' + D.fmt(v.recall).slice(0, 6) + ')' : '');
      var meta = ['Wiedervorlage: ' + rec, 'erstellt ' + D.fmtDay(v.createdAt, data.today), M.typeLabel(v.type)];
      if (v.status === 'waiting') meta.push('wartet auf Rückmeldung');
      var dl = v.deadline ? D.relDeadline(v.deadline, data.today) : '';
      var dlStrong = !!v.deadline && cls.dD <= 3;
      var metaText = meta.join(' · ');
      var metaW = P.widthOf(metaText, 'F1', 8.5) + (dl ? P.widthOf('  ' + dl, dlStrong ? 'F2' : 'F1', 8.5) + 10 : 0);
      var dlOwnLine = dl && metaW > textW;
      var note = opts.notes && it.local && it.local.note ? P.wrap('Notiz: ' + it.local.note, 'F1', 8.5, textW, textW) : [];
      var nLines = Math.max(0, Math.min(3, Number(opts.lines) || 0));
      var h = 4 + lines.length * 13.5 + 12 + (dlOwnLine ? 12 : 0) + note.length * 11 + nLines * 16 + 6;
      return { it: it, v: v, imp: imp, eff: eff, pat: pat, prefixW: prefixW, lines: lines, metaText: metaText, dl: dl, dlStrong: dlStrong, dlOwnLine: dlOwnLine, note: note, nLines: nLines, h: h, textX: textX, textW: textW };
    }

    function draw(b) {
      var top = y;
      doc.rect(MARGIN + 2, top + 2, 10, 10, { stroke: 0, width: 0.9 });
      var x = b.textX, ty = top + 11;
      for (var i = 0; i < b.imp; i++) { doc.star(x + 5, ty - 4, 5, 0.1); x += 11; }
      if (b.imp) x += 3;
      if (b.eff) {
        doc.rect(x, ty - 9.5, 12, 12, { stroke: 0.2, width: 0.7 });
        doc.text(x + 6 - P.widthOf(b.eff, 'F2', 8.5) / 2, ty - 0.5, b.eff, 'F2', 8.5, 0);
        x += 16;
      }
      if (b.pat) { doc.text(x, ty, b.pat, 'F2', 10.5, 0); x += P.widthOf(b.pat, 'F2', 10.5) + 7; }
      b.lines.forEach(function (ln, k) {
        doc.text(k === 0 ? x : b.textX, ty + k * 13.5, ln, 'F1', 10.5, 0);
      });
      var my = ty + (b.lines.length - 1) * 13.5 + 13;
      doc.text(b.textX, my, b.metaText, 'F1', 8.5, 0.3);
      if (b.dl) {
        var dx = b.dlOwnLine ? b.textX : b.textX + P.widthOf(b.metaText, 'F1', 8.5) + 10;
        if (b.dlOwnLine) my += 12;
        var font = b.dlStrong ? 'F2' : 'F1';
        var dw = P.widthOf(b.dl, font, 8.5);
        if (b.dlStrong) doc.rect(dx - 3, my - 8, dw + 6, 11, { fill: 0.88 });
        doc.text(dx, my, b.dl, font, 8.5, b.dlStrong ? 0 : 0.3);
      }
      b.note.forEach(function (ln) { my += 11; doc.text(b.textX, my, ln, 'F1', 8.5, 0.25); });
      for (var n = 0; n < b.nLines; n++) {
        my += 16;
        doc.line(b.textX, my, Wd - MARGIN, my, 0.4, 0.75);
      }
      y = top + b.h;
      doc.line(MARGIN, y - 2, Wd - MARGIN, y - 2, 0.4, 0.88);
    }

    header();
    data.sections.forEach(function (sec) {
      var blocks = sec.items.map(prepare);
      ensure(22 + (blocks.length ? blocks[0].h : 16));
      doc.rect(MARGIN, y, CW, 18, { fill: 0.92 });
      doc.text(MARGIN + 6, y + 12.5, sec.title + ' – ' + sec.items.length + (sec.items.length === 1 ? ' Aufgabe' : ' Aufgaben'), 'F2', 10.5, 0);
      y += 24;
      if (!blocks.length) {
        doc.text(MARGIN + 6, y + 8, 'Keine Aufgaben.', 'F1', 9.5, 0.35);
        y += 20;
      }
      blocks.forEach(function (b) { ensure(b.h); draw(b); });
      y += 8;
    });

    // Tagesliste: Freiraum für weitere handschriftliche Notizen
    if (kind === 'today' && H - BOTTOM_LIMIT - y > 70) {
      doc.text(MARGIN, y + 12, 'Notizen', 'F2', 10.5, 0);
      y += 20;
      while (y + 18 < H - BOTTOM_LIMIT) { y += 18; doc.line(MARGIN, y, Wd - MARGIN, y, 0.4, 0.75); }
    }

    // Fußzeile mit Seitenzahlen
    var stamp = D.fmtDateTime(D.isoNow());
    var total = doc.pages.length;
    doc.pages.forEach(function (ops, i) {
      doc.cur = ops;
      doc.text(MARGIN, H - 26, 'Wiedervorlage · erstellt ' + stamp + ' · Vertraulich – nach Gebrauch vernichten', 'F1', 7.5, 0.45);
      var pg = 'Seite ' + (i + 1) + ' von ' + total;
      doc.text(Wd - MARGIN - P.widthOf(pg, 'F1', 7.5), H - 26, pg, 'F1', 7.5, 0.45);
    });

    var name = 'Wiedervorlage_' + title + '_' + data.today + '.pdf';
    return { bytes: doc.build('Wiedervorlage – ' + title + ' ' + D.fmt(data.today)), filename: name, count: data.count, pages: total };
  };
})(typeof globalThis !== 'undefined' ? globalThis : self);
