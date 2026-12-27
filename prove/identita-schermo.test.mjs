// Prove a schermo dell'IDENTITÀ: nome e marchio, forma, carattere incorporato, un colore per schermata, passaggio dal nome di prima.
import test from 'node:test';
import assert from 'node:assert/strict';
import { INDIRIZZO, NOME, giri, apri, vai, finche, composta, ruolo, rgb, senzaAvvio, nuovoContesto, finestraAperta, finestraChiusa } from './banco.mjs';

const COLORI = { '': null, cibo: 'cibo', palestra: 'palestra', percorso: 'percorso', impostazioni: null, guida: null };
const RUOLI = ['--accento', '--su-accento', '--accento-testo', '--tinta'];
// il colore di un elemento, ruolo per ruolo, e ciò che non deve cambiare mai
const ruoliDi = (p, sel) => p.evaluate(([s, r]) => { const e = getComputedStyle(document.querySelector(s)); return r.map(v => e.getPropertyValue(v).trim()).join(); }, [sel, RUOLI]);
const fisso = p => p.evaluate(() => { const s = getComputedStyle(document.getElementById('vista')); return ['--fondo', '--testo', '--contorno', '--fig-arto', '--fig-busto', '--ok', '--no', 'font-family'].map(v => s.getPropertyValue(v).trim()).join(); });

giri('identità', async ({ t, p, largo, tema, immagine }) => {
  await apri(p);
  await t.test('nome, marchio e forma', async () => {
    assert.deepEqual(await p.evaluate(() => [document.title, document.getElementById('titolo').textContent, document.getElementById('marchio').checkVisibility()]), ['bis', 'bis', true]);
    await vai(p, 'cibo');
    assert.equal(await p.evaluate(() => document.getElementById('marchio').checkVisibility()), false, 'il marchio sta con il nome');
    assert.deepEqual(await p.evaluate(() => { const s = getComputedStyle(document.querySelector('.btn')); return [s.borderRadius, s.borderTopWidth, s.boxShadow, getComputedStyle(document.querySelector('.ic')).strokeWidth]; }), ['0px', '2px', 'none', '2px']);
    assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.cibo-valore')).fontVariantNumeric.includes('tabular-nums')), true);
  });

  await t.test('ogni schermata ha il suo colore; Oggi, Impostazioni e Guida restano di base', async () => {
    const base = await ruoliDi(p, 'body'), visti = {}, comune = await fisso(p);
    for (const [s, colore] of Object.entries(COLORI)) {
      await vai(p, s); visti[s] = await ruoliDi(p, '#vista');
      assert.deepEqual(await p.evaluate(() => [document.getElementById('vista').dataset.colore ?? null, document.querySelector('.testata').dataset.colore ?? null]), [colore, colore], s);
      if (colore) assert.notEqual(visti[s], base, s); else assert.equal(visti[s], base, s);
      assert.equal(await fisso(p), comune, s + ': testo, figura, giusto e sbagliato non cambiano');
      if (['', 'cibo', 'palestra', 'percorso'].includes(s)) {   // nella barra è pieno solo dove si è, e del suo colore
        const [pieno, altri, atteso] = await p.evaluate(() => { const f = e => getComputedStyle(e).backgroundColor, qui = document.querySelector('#barra-bassa [aria-current]'), sonda = document.createElement('i'); sonda.style.background = getComputedStyle(qui).getPropertyValue('--accento'); document.body.append(sonda); const a = f(sonda); sonda.remove();
          return [f(qui.querySelector('.ic')), [...document.querySelectorAll('#barra-bassa a:not([aria-current]) .ic')].map(f), a]; });
        assert.equal(pieno, atteso, s); assert.ok(altri.every(c => c === 'rgba(0, 0, 0, 0)'), s);
      }
      await composta(p, (s || 'oggi') + ' a colori'); await immagine('colore-' + (s || 'oggi'));
    }
    assert.equal(new Set(Object.values(visti)).size, 4, 'tre colori e la base');
    await vai(p, '');
    for (const [id, s] of [['oggi-pasti', 'cibo'], ['oggi-allenamento', 'palestra'], ['oggi-misure', 'percorso'], ['oggi-soglie', 'cibo']]) assert.equal(await ruoliDi(p, '#' + id), visti[s], id);
    await p.click('#oggi-misura'); await finestraAperta(p);
    assert.equal(await ruoliDi(p, 'dialog'), visti.percorso, 'un foglio ha il colore del blocco da cui si apre');
    await p.keyboard.press('Escape'); await finestraChiusa(p);
    await vai(p, 'cibo'); await p.evaluate(() => { ciboFoglioAlimento(ciboBozzaAlimento()); }); await finestraAperta(p);
    assert.equal(await ruoliDi(p, 'dialog'), visti.cibo);
    await p.keyboard.press('Escape'); await finestraChiusa(p);
  });

  await t.test('nella scheda di un esercizio corretto, errore e avvio hanno tre colori diversi', async () => {
    await vai(p, 'palestra/squat-manubrio');
    const fondo = sel => p.evaluate(s => getComputedStyle(document.querySelector(s)).backgroundColor, sel), accento = await p.evaluate(() => { const s = document.createElement('i'); s.style.background = 'var(--accento)'; document.getElementById('vista').append(s); const c = getComputedStyle(s).backgroundColor; s.remove(); return c; });
    assert.equal(await fondo('#pal-corretto'), rgb(ruolo('ok')[tema])); assert.equal(await fondo('#pal-moto'), accento);
    await p.click('.pal-variante.pal-no');
    assert.equal(await fondo('.pal-variante.pal-no'), rgb(ruolo('no')[tema])); assert.notEqual(await fondo('#pal-corretto'), rgb(ruolo('ok')[tema]));
    assert.equal(await p.evaluate(() => getComputedStyle(document.querySelector('.fig-arto')).fill), rgb(ruolo('fig-arto')[tema]), 'la figura non segue i colori');
    await composta(p, 'scheda con un errore');
  });
});

test('primo avvio dopo il cambio di nome: dati, segreti, schede e foto si ritrovano; le voci e il magazzino di prima spariscono', async () => {
  const contesto = await nuovoContesto({ viewport: { width: 360, height: 800 } }), p = await contesto.newPage(), errori = [], esterne = [];
  p.on('pageerror', e => errori.push(String(e))); p.on('console', m => { if (m.type() === 'error' && !m.location().url.endsWith('favicon.ico')) errori.push(m.text()); });
  p.on('request', r => { if (!r.url().startsWith(INDIRIZZO) && !/^(data|blob):/.test(r.url())) esterne.push(r.url()); });
  await p.goto(INDIRIZZO + 'icone/icona.svg');   // stessa origine, l'app non è ancora partita
  await p.evaluate(async () => {
    const pasto = { stato: 'voci', voci: [{ nome: 'Pane', kcal: 250 }] };
    localStorage.setItem('tappa-dati', JSON.stringify({ schema: 1, imp: { tema: 'scuro', avvio: 'no', aiuti: true }, giorni: { '2026-12-20': { pasti: { cena: pasto }, peso: 80, modificato: 5 } } }));
    for (const [k, v] of Object.entries({ tema: 'scuro', avvio: 'no', 'ultima-copia': '7', assistente: '{"chiave":"segreto-uno"}', dropbox: '{"rinnovo":"segreto-due"}', 'da-parte': 'grezzi' })) localStorage.setItem('tappa-' + k, v);
    const db = await new Promise((ok, no) => { const r = indexedDB.open('tappa-magazzino', 1); r.onupgradeneeded = () => { for (const d of ['schede', 'immagini', 'stato']) r.result.createObjectStore(d); }; r.onsuccess = () => ok(r.result); r.onerror = no; });
    await new Promise(ok => { const t = db.transaction(['schede', 'immagini', 'stato'], 'readwrite'); t.objectStore('schede').put({ dettagli: [], teoria: [], foto: [] }, 'plank'); t.objectStore('immagini').put('data:image/webp;base64,AAAA', 'f1'); t.objectStore('stato').put({ nome: 'Il mio' }, 'pacchetto'); t.oncomplete = ok; });
    db.close();
  });
  await p.goto(INDIRIZZO); await senzaAvvio(p);
  assert.equal(await p.evaluate(() => document.documentElement.dataset.tema), 'scuro', 'il tema è giusto dal primo disegno');
  assert.deepEqual(await p.evaluate(() => [D.giorni['2026-12-20'].peso, assStato().chiave, sincVoce().rinnovo, ultimaCopia(), datiDaParte().map(c => c.grezzo)]), [80, 'segreto-uno', 'segreto-due', 7, ['grezzi']]);
  assert.deepEqual(await p.evaluate(async () => [await magazzinoStato(), await magazzinoImmagine('f1')]), [{ nome: 'Il mio', schede: 1, foto: 1 }, 'data:image/webp;base64,AAAA']);
  assert.deepEqual(await p.evaluate(() => Object.keys(localStorage).filter(k => k.startsWith('tappa'))), []);
  await finche(p, async () => !(await indexedDB.databases()).some(d => d.name.startsWith('tappa')));
  assert.equal(await p.evaluate(() => { salva(); return /segreto/.test(localStorage.getItem('bis-dati') + pacchetto(D)); }), false, 'i segreti restano fuori da dati e copie');
  await p.reload(); await senzaAvvio(p);
  assert.deepEqual(await p.evaluate(async () => [D.giorni['2026-12-20'].peso, (await magazzinoStato()).foto]), [80, 1], 'e restano alla seconda apertura');
  assert.deepEqual([errori, esterne], [[], []], 'nessun errore, nessuna richiesta fuori');
  await contesto.close();
});
