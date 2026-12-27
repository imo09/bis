// SPESA (docs/contratti.md, punto 89): la pagina #cibo/spesa. Una lista fissa, modificabile a piacere, che si spunta mentre si fa la spesa.
// Una voce: { id, nome, quanto, reparto, fatto, alimento, modificato }. "alimento" dice da quale alimento viene e può essere null: la voce vive comunque
// per conto suo, così cambiare o togliere un alimento non tocca la lista. Le voci stanno nei dati dell'app: seguono copie, sincronizzazione e unione.
// Righe, foglio e salvataggio sono quelli di 62-cibo.js.

let spesaSolo = 'tutta';   // 'tutta' | 'manca': che cosa mostra l'elenco (non si salva)

const spesaVoci = () => vivi(D.spesa);
// In ordine alfabetico: spuntare una voce non la sposta, così la riga resta sotto il dito
const spesaInOrdine = voci => [...voci].sort((a, b) => a.nome.localeCompare(b.nome, 'it') || (a.id < b.id ? -1 : 1));
const spesaReparto = r => CIBO_REPARTI[r] ? r : 'altro';
// spesaDaAlimento(alimento) -> la sua voce. L'id viene da quello dell'alimento: due dispositivi che partono dalla stessa lista non la raddoppiano.
const spesaDaAlimento = a => ({ id: 'sp-' + a.id, nome: ciboNomeAlimento(a), quanto: '', reparto: spesaReparto(a.reparto), fatto: false, alimento: a.id, ...(a.esempio && { esempio: true }), modificato: Date.now() });
// a parole, per la riga in Cibo
function spesaStato(voci = spesaVoci()) {
  const manca = voci.filter(v => !v.fatto).length;
  return !voci.length ? 'vuota' : manca ? manca + ' da prendere' : 'fatta';
}

// La riga in Cibo che porta alla lista
function spesaCollegamento() {
  return el('section.scheda.spesa-porta', {}, el('a.cibo-riga', { id: 'cibo-spesa', href: '#cibo/spesa' }, icona('spesa'), el('span.cibo-riga-testo', {}, el('b', { testo: 'Spesa' })), el('span.cibo-valore', { testo: spesaStato() }), icona('avanti')));
}

function vistaSpesa() {
  const voci = spesaVoci(), manca = voci.filter(v => !v.fatto), viste = spesaSolo === 'manca' ? manca : voci, alimenti = vivi(D.alimenti);
  const frase = !voci.length ? 'La lista è vuota.' : manca.length ? 'Da prendere ' + (manca.length === voci.length ? conta(voci.length, 'voce', 'voci') : `${conta(manca.length, 'voce', 'voci')} su ${voci.length}`) + '.' : 'Spesa fatta.';
  const nuova = pulsante('Aggiungi', 'aggiungi', { id: 'spesa-aggiungi', 'aria-haspopup': 'dialog', onclick: () => spesaFoglio() });
  return [
    el('section.scheda.blocco', { id: 'spesa-risposta' },
      el('div.spesa-cima', {}, el('p.risposta.cresce', { testo: frase }), info('ciboSpesa')),
      el('div.azioni', {},
        !voci.length && alimenti.length > 0 && el('button.btn.principale', { type: 'button', id: 'spesa-parti', testo: alimenti.length === 1 ? 'Parti dal tuo alimento' : `Parti dai tuoi ${alimenti.length} alimenti`, onclick: () => spesaRiempi(alimenti) }),
        nuova, manca.length < voci.length && pulsante('Togli le spunte', 'ripristina', { id: 'spesa-daccapo', onclick: spesaDaCapo }))),
    voci.length > 0 && segmenti('spesa-solo', 'Voci da mostrare', [['tutta', 'Tutta'], ['manca', 'Da prendere']], spesaSolo, v => { spesaSolo = v; disegna(); }),
    ...Object.keys(CIBO_REPARTI).map(r => spesaGruppo(r, viste.filter(v => spesaReparto(v.reparto) === r), voci.filter(v => spesaReparto(v.reparto) === r)))
  ];
}

function spesaGruppo(reparto, viste, tutte) {
  if (!viste.length) return null;
  const manca = tutte.filter(v => !v.fatto).length;
  return el('section.scheda.spesa-gruppo', { id: 'spesa-reparto-' + reparto, 'aria-label': CIBO_REPARTI[reparto] },
    el('div.spesa-testa', {}, el('h2.con-segno', {}, icona(reparto), CIBO_REPARTI[reparto]), el('span.cibo-minuto', { testo: manca ? manca + ' su ' + tutte.length : 'fatto' })),
    el('ul.cibo-elenco', {}, spesaInOrdine(viste).map(v => el('li.spesa-voce', {},
      el('button.spesa-spunta', { type: 'button', id: 'spesa-' + v.id, role: 'checkbox', 'aria-checked': String(v.fatto), onclick: () => spesaSpunta(v) },
        el('span.spesa-casella', {}, v.fatto && icona('fatto')), el('span.cibo-riga-testo', {}, el('span.spesa-nome', { testo: v.nome }), v.quanto && el('span.cibo-minuto', { testo: v.quanto }))),
      el('button.bi', { type: 'button', id: 'spesa-cambia-' + v.id, 'aria-label': 'Modifica ' + v.nome, 'aria-haspopup': 'dialog', onclick: () => spesaFoglio(v) }, icona('modifica'))))));
}

// Spuntare è reversibile con un altro tocco: l'avviso con Annulla serve solo quando la voce sparisce dall'elenco
function spesaSpunta(voce) {
  const spesa = ciboMetti(D.spesa, { ...voce, fatto: !voce.fatto, modificato: Date.now() });
  if (spesaSolo === 'manca') { ciboCambia({ spesa }, 'Presa: ' + voce.nome); return; }
  D = { ...D, spesa };
  if (!salva()) avviso('Cambiato, non salvato');
  disegna();
}
function spesaDaCapo() {
  const adesso = Date.now();
  spesaSolo = 'tutta';
  ciboCambia({ spesa: D.spesa.map(v => v.fatto && !v.eliminato ? { ...v, fatto: false, modificato: adesso } : v) }, 'Spunte tolte');
}
function spesaRiempi(alimenti) {
  ciboCambia({ spesa: alimenti.map(spesaDaAlimento).reduce(ciboMetti, D.spesa) }, conta(alimenti.length, 'voce aggiunta', 'voci aggiunte'));
}

// spesaFoglio(voce): nome, quantità a parole, reparto; senza voce ne crea una. Scrivendo il nome si trovano gli alimenti, che portano con sé il reparto.
function spesaFoglio(voce) {
  let alimento = voce ? voce.alimento : null;
  const errore = el('p.errore', { id: 'spesa-errore', role: 'alert' }), trovati = el('ul.cibo-elenco', { id: 'spesa-trovati' });
  const nome = el('input.casella', { type: 'text', id: 'spesa-nome', autocomplete: 'off', maxlength: '80', value: voce ? voce.nome : '', 'aria-describedby': 'spesa-errore', oninput: () => { alimento = voce ? voce.alimento : null; dici(''); cerca(); } });
  const quanto = el('input.casella', { type: 'text', id: 'spesa-quanto', autocomplete: 'off', maxlength: '40', placeholder: '2 confezioni', value: voce ? voce.quanto : '' });
  const reparto = el('select.casella', { id: 'spesa-reparto' }, Object.entries(CIBO_REPARTI).map(([v, testo]) => el('option', { value: v, testo, selected: v === (voce ? spesaReparto(voce.reparto) : 'altro') })));
  const dici = testo => { errore.textContent = testo; nome.setAttribute('aria-invalid', String(!!testo)); };
  const cerca = () => {
    const parole = ciboSemplice(nome.value).split(/\s+/).filter(Boolean), presi = new Set(spesaVoci().map(v => v.alimento));
    const quali = voce || !parole.length ? [] : vivi(D.alimenti).filter(a => !presi.has(a.id) && parole.every(p => ciboSemplice(ciboNomeAlimento(a)).includes(p))).slice(0, 5);
    trovati.replaceChildren(...quali.map(a => ciboRiga({ id: 'spesa-da-' + a.id, nome: ciboNomeAlimento(a), segno: ciboSegnoReparto(a), onclick: () => {
      nome.value = ciboNomeAlimento(a); reparto.value = spesaReparto(a.reparto); alimento = a.id; dici(''); trovati.replaceChildren(); quanto.focus();
    } })));
  };
  const salvaVoce = () => {
    const scritto = ciboPulito(nome.value);
    if (!scritto) { dici('Serve un nome.'); nome.focus(); return; }
    if (spesaVoci().some(v => v.nome.toLowerCase() === scritto.toLowerCase() && !(voce && v.id === voce.id))) { dici('È già in lista.'); nome.focus(); return; }
    const { esempio: _e, ...prima } = voce || { id: alimento ? 'sp-' + alimento : ciboNuovoId('sp', D.spesa), fatto: false };
    ciboChiudi();
    ciboCambia({ spesa: ciboMetti(D.spesa, { ...prima, nome: scritto, quanto: ciboPulito(quanto.value, 40), reparto: reparto.value, alimento, modificato: Date.now() }) }, voce ? 'Voce cambiata' : 'In lista: ' + scritto);
  };
  ciboFoglio(voce ? 'Voce della spesa' : 'Nuova voce', [
    el('div.cibo-campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'spesa-nome', testo: 'Nome' })), nome, errore, trovati),
    el('div.cibo-campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'spesa-quanto', testo: 'Quantità, se serve' })), quanto),
    el('div.cibo-campo', {}, el('div.campo-testa', {}, el('label.etichetta', { for: 'spesa-reparto', testo: 'Reparto' })), reparto)],
  [voce && pulsante('Togli', 'cestino', { id: 'spesa-togli', onclick: () => { ciboChiudi(); ciboCambia({ spesa: ciboMetti(D.spesa, ciboVia(voce)) }, 'Tolta: ' + voce.nome); } }),
    el('button.btn.principale', { type: 'submit', id: 'spesa-salva', testo: 'Salva' })], { invia: salvaVoce });
  if (!voce) nome.focus();
}
