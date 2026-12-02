// Tagesliste / Gesamtliste als PDF – Inhalt mit pdftotext und pypdf geprüft
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const H = require('./helpers');

let server, browser, base, tmp;
test.before(async () => {
  server = await H.startServer(); browser = await H.launch(); base = `http://127.0.0.1:${server.port}/`;
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wv-pdf-'));
});
test.after(async () => { await browser.close(); await server.close(); });

function pdfText(file) { return execFileSync('pdftotext', ['-layout', file, '-']).toString('utf8'); }
function pdfCheck(file) {
  return execFileSync('python3', ['-I', '-c', 'import sys,pypdf; r=pypdf.PdfReader(sys.argv[1], strict=True); print(len(r.pages)); print(r.metadata.title)', file]).toString('utf8').trim().split('\n');
}
async function exportPdf(page, kind, setup) {
  await page.click('#btnPrint');
  await page.waitForSelector('#dlgPrint[open]');
  await page.click(`#dlgPrint .seg-btn[data-val="${kind}"]`);
  if (setup) await setup(page);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#prDownload')]);
  const file = path.join(tmp, kind + '-' + Date.now() + '-' + dl.suggestedFilename());
  await dl.saveAs(file);
  return { file, name: dl.suggestedFilename() };
}

const DATA = [
  { title: 'Arztbrief fertigstellen', patient: 'Musterfrau, E.', recall: '2026-11-06', deadline: '2026-11-10', important: 2, effort: 'S', note: 'Vorbefunde im Postfach' },
  { title: 'Rückruf Angehörige wegen Übergabe', patient: 'Müller, M.', recall: '2026-11-10', deadline: '2026-11-12' },
  { title: 'Labor kontrollieren', recall: '2026-11-09', effort: 'L' },
  { title: 'Bescheinigung nächste Woche', recall: '2026-11-15' },
  { title: 'Antrag später', recall: '2026-12-20' },
  { title: 'Irgendwann klären', recall: null }
];

test('Tagesliste als PDF: nur Heute & überfällig, Fristmeldung, Umlaute, Schreibbereich', async () => {
  const { ctx, page } = await H.newPage(browser, base);
  await H.seed(page, DATA);
  const { file, name } = await exportPdf(page, 'today');
  assert.equal(name, 'Wiedervorlage_Tagesliste_2026-11-10.pdf');
  const [pages, title] = pdfCheck(file);
  assert.equal(pages, '1');
  assert.equal(title, 'Wiedervorlage – Tagesliste 10.11.2026');
  const t = pdfText(file);
  for (const s of ['Tagesliste', 'Dienstag, 10.11.2026', 'Heute & überfällig – 3 Aufgaben', 'Arztbrief fertigstellen', 'Musterfrau, E.',
    'Rückruf Angehörige wegen Übergabe', 'Müller, M.', 'Labor kontrollieren', 'Frist läuft heute ab!', 'Frist nähert sich! (Do 12.11.)',
    'erstellt 10.11.', 'Seit 4 Tagen (06.11.)', 'Notizen', 'Seite 1 von 1', 'Vertraulich – nach Gebrauch vernichten']) {
    assert.ok(t.includes(s), 'fehlt: ' + s);
  }
  for (const s of ['Bescheinigung nächste Woche', 'Antrag später', 'Vorbefunde im Postfach']) assert.ok(!t.includes(s), 'unerwartet: ' + s);
  // Reihenfolge wie in der App (Frist heute zuerst)
  assert.ok(t.indexOf('Arztbrief') < t.indexOf('Rückruf') && t.indexOf('Rückruf') < t.indexOf('Labor kontrollieren'));
  await ctx.close();
});

test('Gesamtliste als PDF: alle Bereiche, ohne Patientenkürzel, mit Notizen, mehrseitig', async () => {
  const { ctx, page } = await H.newPage(browser, base);
  const many = DATA.concat(Array.from({ length: 70 }, (_, i) => ({ title: 'Fiktive Aufgabe Nummer ' + (i + 1), recall: '2026-11-' + String(11 + (i % 19)).padStart(2, '0') })));
  await H.seed(page, many);
  const { file, name } = await exportPdf(page, 'all', async (p) => {
    await p.uncheck('#prPatients');
    await p.check('#prNotes');
  });
  assert.equal(name, 'Wiedervorlage_Gesamtliste_2026-11-10.pdf');
  const [pages] = pdfCheck(file);
  assert.ok(Number(pages) >= 3, 'Seiten: ' + pages);
  const t = pdfText(file);
  for (const s of ['Gesamtliste', 'Heute & überfällig – 3 Aufgaben', 'Nächste 7 Tage', 'Später', 'Wiedervorlage unbekannt', 'Datum unbekannt',
    'Bescheinigung nächste Woche', 'Antrag später', 'Irgendwann klären', 'Notiz: Vorbefunde im Postfach', 'Fiktive Aufgabe Nummer 70', 'Seite ' + pages + ' von ' + pages, '(Fortsetzung)']) {
    assert.ok(t.includes(s), 'fehlt: ' + s);
  }
  assert.ok(!t.includes('Musterfrau') && !t.includes('Müller, M.'), 'Patientenkürzel trotz Abwahl im PDF');
  // Einstellungen werden gemerkt
  await page.click('#btnPrint');
  assert.equal(await page.isChecked('#prPatients'), false);
  assert.equal(await page.getAttribute('#dlgPrint .seg-btn[data-val="all"]', 'aria-checked'), 'true');
  await page.keyboard.press('Escape');
  await ctx.close();
});

test('„Öffnen und drucken“ öffnet die PDF in einem neuen Tab; Taste P öffnet den Dialog', async () => {
  const { ctx, page, log } = await H.newPage(browser, base);
  await H.seed(page, DATA.slice(0, 2));
  await page.click('.foot');
  await page.keyboard.press('p');
  await page.waitForSelector('#dlgPrint[open]');
  // Hinweis: Das kopflose Test-Chromium hat keinen PDF-Betrachter; geprüft wird das Öffnen des Tabs mit der PDF
  await page.evaluate(() => { window.__opened = []; const o = window.open; window.open = function (u) { window.__opened.push(String(u)); return o.apply(window, arguments); }; });
  const [popup] = await Promise.all([ctx.waitForEvent('page'), page.click('#prOpen')]);
  assert.ok(popup);
  const opened = await page.evaluate(() => window.__opened);
  assert.equal(opened.length, 1);
  assert.match(opened[0], /^blob:http/);
  assert.equal(await page.evaluate(() => document.getElementById('dlgPrint').open), false);
  assert.deepEqual(log.filter((l) => /pageerror|Content Security/.test(l)), []);
  await ctx.close();
});
