// Prove a schermo della versione 0.3: la spesa, il cibo e l'allenamento accesi o spenti nel percorso, i lati della figura.
import test from 'node:test';
import assert from 'node:assert/strict';
import { NOME, giri, apri, vai, finche, composta, finestraAperta, finestraChiusa } from './banco.mjs';

const salvati = p => p.evaluate(n => JSON.parse(localStorage.getItem(n + '-dati')), NOME);
const testo = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e && e.innerText.trim(); }, sel);
const ce = (p, sel) => p.evaluate(s => !!document.querySelector(s), sel);
const svuotaAvvisi = p => p.evaluate(() => document.getElementById('avvisi').replaceChildren());

giri('spesa, percorso, lati', async ({ t, p, immagine }) => {
  await apri(p); await p.evaluate(() => { salva(); });   // i dati della prima apertura si scrivono solo quando cambia qualcosa

  await t.test('spesa: si riempie dagli alimenti, si spunta, si ricomincia', async () => {
    await vai(p, 'cibo'); assert.match(await testo(p, '#cibo-spesa'), /Spesa\s+vuota/);
    await p.click('#cibo-spesa'); await finche(p, () => document.getElementById('spesa-parti'));
    assert.equal(await testo(p, '#titolo'), 'Spesa'); await composta(p, 'spesa vuota');
    const quanti = (await salvati(p)).alimenti.length;
    await p.click('#spesa-parti'); await svuotaAvvisi(p);
    assert.equal(await testo(p, '#spesa-risposta .risposta'), `Da prendere ${quanti} voci.`);
    const [prima, seconda] = await p.evaluate(() => [...document.querySelectorAll('.spesa-spunta')].map(b => b.id));
    await p.click('#' + prima); await p.click('#' + seconda);
    assert.equal(await p.getAttribute('#' + prima, 'aria-checked'), 'true');
    assert.equal(await testo(p, '#spesa-risposta .risposta'), `Da prendere ${quanti - 2} voci su ${quanti}.`);
    assert.equal(await p.evaluate(() => document.activeElement.id), seconda, 'il fuoco resta sulla riga');
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.spesa-spunta')].slice(0, 2).map(b => b.id)), [prima, seconda], 'una voce presa non si sposta');
    await composta(p, 'spesa'); await immagine('spesa');
    await p.click('#spesa-solo-manca'); assert.equal(await ce(p, '#' + prima), false);
    const terza = await p.evaluate(() => document.querySelector('.spesa-spunta').id);
    await p.click('#' + terza); assert.equal(await ce(p, '#' + terza), false);
    await p.click('.avviso.con-azione button'); assert.equal(await ce(p, '#' + terza), true, 'Annulla la rimette');
    await p.click('#spesa-daccapo'); await svuotaAvvisi(p);
    assert.equal((await salvati(p)).spesa.filter(v => v.fatto).length, 0); assert.equal(await ce(p, '#spesa-daccapo'), false);
  });

  await t.test('spesa: aggiungere, cambiare, togliere; gli alimenti non si toccano', async () => {
    const alimenti = (await salvati(p)).alimenti;
    await p.click('#spesa-aggiungi'); await finestraAperta(p);
    await p.click('#spesa-salva'); assert.equal(await testo(p, '#spesa-errore'), 'Serve un nome.');
    await p.fill('#spesa-nome', 'Carta da forno'); await p.fill('#spesa-quanto', '1 rotolo'); await composta(p, 'nuova voce');
    await p.keyboard.press('Enter'); await finestraChiusa(p); await svuotaAvvisi(p);
    const mia = (await salvati(p)).spesa.find(v => v.nome === 'Carta da forno');
    assert.deepEqual([mia.quanto, mia.reparto, mia.alimento, mia.fatto], ['1 rotolo', 'altro', null, false]);
    await p.click('#spesa-aggiungi'); await finestraAperta(p); await p.fill('#spesa-nome', 'carta da forno'); await p.click('#spesa-salva');
    assert.equal(await testo(p, '#spesa-errore'), 'È già in lista.'); await p.click('.foglio-chiudi'); await finestraChiusa(p);
    await p.click('#spesa-cambia-' + mia.id); await finestraAperta(p); await p.selectOption('#spesa-reparto', 'dispensa'); await p.click('#spesa-salva'); await finestraChiusa(p); await svuotaAvvisi(p);
    assert.equal(await ce(p, '#spesa-reparto-dispensa #spesa-' + mia.id), true);
    // una voce tolta si ritrova fra i suggerimenti, con il suo reparto
    const una = (await salvati(p)).spesa.find(v => v.alimento);
    await p.click('#spesa-cambia-' + una.id); await finestraAperta(p); await p.click('#spesa-togli'); await finestraChiusa(p); await svuotaAvvisi(p);
    assert.equal(await ce(p, '#spesa-' + una.id), false);
    await p.click('#spesa-aggiungi'); await finestraAperta(p); await p.fill('#spesa-nome', una.nome.slice(0, 5)); await p.click('#spesa-da-' + una.alimento);
    assert.deepEqual(await p.evaluate(() => [document.getElementById('spesa-nome').value, document.getElementById('spesa-reparto').value]), [una.nome, una.reparto]);
    await p.click('#spesa-salva'); await finestraChiusa(p); await svuotaAvvisi(p);
    assert.equal((await salvati(p)).spesa.filter(v => v.id === una.id && !v.eliminato).length, 1);
    assert.deepEqual((await salvati(p)).alimenti, alimenti);
    await p.click('#indietro'); await finche(p, () => location.hash === '#cibo');
    assert.match(await testo(p, '#cibo-spesa'), /da prendere/);
  });

  await t.test('solo allenamento: Oggi parla della seduta, Percorso non parla di kcal, Cibo si usa e si dice fuori', async () => {
    await vai(p, 'percorso'); assert.equal(await ce(p, '#perc-fuori'), false);
    await p.click('#perc-segue-cibo'); await svuotaAvvisi(p);
    assert.equal((await salvati(p)).percorso.segue, 'palestra');
    assert.doesNotMatch(await testo(p, '#vista'), /kcal|[Dd]eficit|[Mm]antenimento/); await composta(p, 'percorso, solo allenamento');
    assert.equal(await ce(p, '#perc-imposta'), false, 'senza il cibo il profilo non serve per partire');
    await p.click('#perc-segue-palestra');
    assert.equal(await testo(p, '#avvisi'), 'Almeno uno resta acceso'); assert.equal((await salvati(p)).percorso.segue, 'palestra'); await svuotaAvvisi(p);
    await vai(p, ''); assert.deepEqual(await p.evaluate(() => ['oggi-pasti', 'oggi-soglie', 'oggi-allenamento', 'oggi-seduta', 'oggi-misure'].map(i => !!document.getElementById(i))), [false, false, false, true, true]);
    assert.doesNotMatch(await testo(p, '#vista'), /kcal/); await composta(p, 'oggi, solo allenamento'); await immagine('oggi-solo-allenamento');
    await vai(p, 'cibo'); assert.match(await testo(p, '#perc-fuori'), /Fuori dal percorso/); assert.equal(await ce(p, '#cibo-giorni'), true); await composta(p, 'cibo fuori dal percorso');
    await vai(p, 'palestra'); assert.equal(await ce(p, '#perc-fuori'), false);
  });

  await t.test('solo cibo: niente sedute in Oggi e in Percorso, Palestra si usa lo stesso; riacceso torna tutto', async () => {
    await vai(p, 'percorso'); await p.click('#perc-segue-cibo'); await p.click('#perc-segue-palestra'); await svuotaAvvisi(p);
    assert.equal((await salvati(p)).percorso.segue, 'cibo');
    assert.equal(await ce(p, '#perc-apri-extra'), false); assert.equal(await ce(p, '#perc-apri-fabbisogno'), true); await composta(p, 'percorso, solo cibo');
    await vai(p, ''); assert.deepEqual(await p.evaluate(() => ['oggi-pasti', 'oggi-allenamento'].map(i => !!document.getElementById(i))), [true, false]); await composta(p, 'oggi, solo cibo');
    await vai(p, 'palestra'); assert.match(await testo(p, '#perc-fuori'), /Fuori dal percorso/); assert.equal(await ce(p, '#pal-inizia'), true); await composta(p, 'palestra fuori dal percorso');
    await p.click('#perc-fuori a'); await finche(p, () => location.hash === '#percorso'); await p.click('#perc-segue-palestra'); await svuotaAvvisi(p);
    assert.equal((await salvati(p)).percorso.segue, 'tutto');
    await vai(p, ''); assert.equal(await ce(p, '#oggi-allenamento'), true);
  });

  await t.test('lati della figura: i pulsanti cambiano lato, un errore li segue, un lato riporta al corretto', async () => {
    await vai(p, 'palestra/squat-manubrio');
    const premuto = () => p.evaluate(() => [...document.querySelectorAll('[id^="pal-vista-"][aria-pressed="true"]')].map(b => b.textContent).join()), stato = () => p.evaluate(() => palFigura.comandi.stato());
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('[id^="pal-vista-"]')].map(b => b.textContent)), ['Lato', 'Davanti', 'Dietro']); assert.equal(await premuto(), 'Lato');
    await p.evaluate(() => palFigura.comandi.pausa());
    const prima = await stato(), disegno = () => p.evaluate(() => document.querySelector('.figura-svg').innerHTML), diLato = await disegno();
    await p.click('#pal-vista-fronte');
    assert.deepEqual([await premuto(), (await stato()).fase, (await stato()).inMoto], ['Davanti', prima.fase, false]); assert.notEqual(await disegno(), diLato); await composta(p, 'squat da davanti'); await immagine('lato-davanti');
    await p.click('#pal-errore-talloni-su'); assert.equal((await stato()).variante, 'talloni-su');
    await p.click('#pal-vista-retro'); assert.deepEqual([(await stato()).variante, await premuto(), await p.getAttribute('#pal-corretto', 'aria-pressed')], ['corretto', 'Dietro', 'true']);
    await p.click('[id^="pal-fase-"]'); assert.equal(await premuto(), 'Dietro', 'cambiando fase il lato resta');
    await vai(p, 'palestra/side-plank'); assert.equal(await ce(p, '[id^="pal-vista-"]'), false, 'un lato solo: nessun pulsante');
  });
});
