// CATALOGO DEGLI ESERCIZI (contratto, punti 18-20): nomi e caratteristiche. Le animazioni stanno in src/28-es-<id>.js e si registrano da sole,
// le schede in src/29-schede.js.

const ANIMAZIONI = {};   // id -> dati dell'animazione, riempito da registraEsercizio

const ESERCIZI = {};
for (const [id, nome, gruppo, attrezzo, tipo] of [
  // seduta A
  ['squat-manubrio', 'Squat con manubrio', 'gambe', 'manubrio', 'multi'],
  ['panca-manubri', 'Panca con manubri', 'petto', 'manubri e panca', 'multi'],
  ['lat-machine', 'Lat machine', 'schiena', 'macchina', 'multi'],
  ['hip-thrust', 'Hip thrust', 'glutei', 'bilanciere e panca', 'multi'],
  ['alzate-laterali', 'Alzate laterali', 'spalle', 'manubri', 'mono'],
  ['curl-manubri', 'Curl con manubri', 'braccia', 'manubri', 'mono'],
  ['plank', 'Plank', 'addome', 'corpo libero', 'tenuta'],
  // seduta B
  ['affondo', 'Affondo', 'gambe', 'manubri', 'multi'],
  ['rematore-manubrio', 'Rematore con manubrio', 'schiena', 'manubrio e panca', 'multi'],
  ['lento-avanti-manubri', 'Lento avanti con manubri', 'spalle', 'manubri', 'multi'],
  ['pulley-basso', 'Pulley basso', 'schiena', 'cavo', 'multi'],
  ['extrarotazioni', 'Extrarotazioni', 'spalle', 'cavo', 'mono'],
  ['push-down', 'Push down', 'braccia', 'cavo', 'mono'],
  ['side-plank', 'Side plank', 'addome', 'corpo libero', 'tenuta']
]) {
  // pronto: ha animazione e scheda. Si ricava, così non può essere sbagliato. Senza 29-schede.js (nelle prove del motore) conta solo l'animazione.
  ESERCIZI[id] = { id, nome, gruppo, attrezzo, tipo, get pronto() { return id in ANIMAZIONI && (typeof SCHEDE === 'undefined' || id in SCHEDE); } };
}

// famigliaAttrezzo('lat-machine') -> 'macchina'     Le famiglie in cui si divide il catalogo: da qui vengono il filtro e il passo dei carichi.
// Con "corpo libero", ruota e sbarra non c'è un peso da scrivere. Un id che non c'è vale null.
const FAMIGLIE_ATTREZZO = ['manubri', 'bilanciere', 'cavi', 'macchina', 'corpo libero'];
function famigliaAttrezzo(id) {
  if (!Object.hasOwn(ESERCIZI, id)) return null;
  const a = ESERCIZI[id].attrezzo;
  return /^bilanciere/.test(a) ? 'bilanciere' : /^manubri/.test(a) ? 'manubri' : /^cavo|^cavi/.test(a) ? 'cavi' : /^macchina/.test(a) ? 'macchina' : 'corpo libero';
}

// Che cosa si scrive accanto a ogni esercizio, per tutti: [che cosa contano i kg, se le ripetizioni sono di un lato solo, altri nomi con cui lo si cerca].
// Gli altri nomi sono quelli d'uso corrente in palestra; muscoli, gruppo e attrezzo si cercano già da soli (64-palestra-catalogo.js).
const UNITA_CARICO = { manubrio: 'kg per manubrio', bilanciere: 'kg sul bilanciere, compresa la sbarra', macchina: 'kg alla macchina', cavo: 'kg al cavo', cavi: 'kg per cavo', libero: 'a corpo libero' };
const DETTI_ESERCIZI = {
  'squat-manubrio': ['manubrio', false, ['goblet squat', 'sumo squat', 'accosciata', 'piegamenti sulle gambe']],
  'panca-manubri': ['manubrio', false, ['distensioni', 'spinte su panca', 'dumbbell press', 'bench press']],
  'lat-machine': ['macchina', false, ['lat pulldown', 'tirate al petto', 'trazioni alla macchina']],
  'hip-thrust': ['bilanciere', false, ['ponte', 'sollevamento del bacino', 'glute bridge']],
  'alzate-laterali': ['manubrio', false, ['lateral raise', 'aperture laterali']],
  'curl-manubri': ['manubrio', false, ['biceps curl', 'flessioni dei gomiti']],
  'plank': ['libero', false, ['tenuta', 'asse', 'core']],
  'affondo': ['manubrio', true, ['affondi', 'lunge', 'lunges']],
  'rematore-manubrio': ['manubrio', true, ['rowing', 'row', 'remata']],
  'lento-avanti-manubri': ['manubrio', false, ['shoulder press', 'military press', 'distensioni sopra la testa']],
  'pulley-basso': ['cavo', false, ['rowing', 'row', 'rematore al cavo', 'seated row']],
  'extrarotazioni': ['cavo', true, ['cuffia dei rotatori', 'rotazioni esterne']],
  'push-down': ['cavo', false, ['pushdown', 'spinte in basso']],
  'side-plank': ['libero', true, ['plank laterale', 'tenuta', 'core']],
  'crunch': ['libero', false, ['core']],
  'reverse-crunch': ['libero', false, ['crunch inverso', 'core']],
  'sit-up': ['libero', false, ['situp', 'core']],
  'crunch-incrociato': ['libero', true, ['crunch obliquo', 'twist', 'core']],
  'reverse-crunch-incrociato': ['libero', true, ['crunch inverso', 'twist', 'core']],
  'ab-wheel': ['libero', false, ['ruota', 'rollout', 'core']],
  'leg-raise': ['libero', false, ['sollevamento delle gambe', 'alzate delle gambe', 'core']],
  'flessioni-anca-supino': ['libero', true, ['dead bug', 'core']],
  'curl-bilanciere': ['bilanciere', false, ['barbell curl', 'curl ez']],
  'curl-cavo': ['cavo', true, ['cable curl']],
  'preacher-curl': ['manubrio', false, ['panca scott', 'curl concentrato']],
  'curl-cavi-alti': ['cavi', false, ['cable curl', 'curl in croce']],
  'curl-panca-inclinata': ['manubrio', false, ['incline curl']],
  'curl-cavo-di-spalle': ['cavo', true, ['bayesian curl', 'cable curl']],
  'extrarotazioni-braccio-alto': ['manubrio', true, ['cuffia dei rotatori', 'rotazioni esterne']],
  'intrarotazioni': ['cavo', true, ['cuffia dei rotatori', 'rotazioni interne']],
  'squat-bulgaro': ['manubrio', true, ['bulgarian split squat', 'affondo con piede rialzato']],
  'stacco': ['bilanciere', false, ['deadlift', 'stacchi']],
  'step-up': ['manubrio', true, ['salita sul gradino', 'step']],
  'hack-squat': ['macchina', false, ['squat alla macchina']],
  'pressa': ['macchina', false, ['leg press']],
  'leg-extension': ['macchina', false, ['estensioni delle gambe']],
  'stacco-gambe-tese': ['bilanciere', false, ['stacco rumeno', 'romanian deadlift', 'stacchi']],
  'leg-curl': ['macchina', false, ['flessioni delle gambe', 'femorali']],
  'panca-bilanciere': ['bilanciere', false, ['panca piana', 'bench press', 'distensioni']],
  'croci-manubri': ['manubrio', false, ['aperture', 'dumbbell fly', 'croci su panca']],
  'chest-press': ['macchina', false, ['panca alla macchina', 'distensioni']],
  'piegamenti': ['libero', false, ['push up', 'pushup', 'flessioni']],
  'dip-parallele': ['libero', false, ['dips', 'parallele']],
  'panca-presa-stretta': ['bilanciere', false, ['close grip bench press', 'distensioni']],
  'calf-seduto': ['macchina', false, ['calf raise', 'calf machine', 'sollevamenti sulle punte']],
  'trazioni': ['libero', false, ['pull up', 'pullup', 'chin up']],
  'pull-down': ['cavo', false, ['pulldown a braccia tese', 'pullover al cavo']],
  'tirate-al-mento': ['bilanciere', false, ['upright row']],
  'alzate-frontali': ['manubrio', false, ['front raise']],
  'alzate-posteriori': ['manubrio', false, ['reverse fly', 'alzate a 90 gradi', 'aperture inverse']],
  'scrollate': ['manubrio', false, ['shrug', 'shrugs', 'alzate di spalle']],
  'scrollate-braccia-alte': ['manubrio', false, ['shrug', 'overhead shrug']],
  'push-down-cavo-singolo': ['cavo', true, ['pushdown a un braccio']],
  'estensioni-busto-piegato': ['manubrio', true, ['kickback', 'kick back']],
  'french-press': ['manubrio', false, ['skull crusher', 'estensioni sdraiato']],
  'french-press-cavo': ['cavo', false, ['estensioni al cavo']],
  'estensioni-dietro-testa': ['manubrio', true, ['overhead extension', 'french press in piedi']],
  'dip-panche': ['libero', false, ['bench dip', 'dips']]
};
// dettiEsercizio('affondo') -> { conta: 'manubrio', unita: 'kg per manubrio', perLato: true, alias: [...] }
function dettiEsercizio(id) {
  const [conta, perLato, alias] = Object.hasOwn(DETTI_ESERCIZI, id) ? DETTI_ESERCIZI[id] : [null, false, []];
  return { conta, unita: UNITA_CARICO[conta] || 'kg', perLato, alias };
}

// Da quali lati si guarda bene l'esecuzione corretta: scelti a occhio, uno per uno, sul disegno di partenza e su quello di arrivo. Fuori restano i lati da cui
// il corpo o l'attrezzo coprono il movimento, e quelli che non aggiungono nulla. Un esercizio che non c'è ha solo il lato da cui è disegnato.
const LATI = [['lato', 'Lato'], ['fronte', 'Davanti'], ['retro', 'Dietro'], ['alto', 'Alto']];
const VISTE_ESERCIZI = {
  'affondo': ['lato', 'fronte', 'retro'],
  'alzate-frontali': ['lato', 'fronte', 'alto'],
  'alzate-laterali': ['fronte', 'retro', 'alto'],
  'alzate-posteriori': ['lato', 'fronte', 'alto'],
  'calf-seduto': ['lato', 'fronte'],
  'chest-press': ['lato', 'fronte', 'alto'],
  'croci-manubri': ['lato', 'fronte', 'alto'],
  'crunch-incrociato': ['lato', 'alto'],
  'crunch': ['lato', 'alto'],
  'curl-bilanciere': ['lato', 'fronte'],
  'curl-cavi-alti': ['lato', 'fronte'],
  'curl-cavo-di-spalle': ['lato', 'fronte'],
  'curl-cavo': ['lato', 'fronte'],
  'curl-manubri': ['lato', 'fronte'],
  'curl-panca-inclinata': ['lato', 'fronte'],
  'dip-panche': ['lato', 'retro'],
  'dip-parallele': ['lato', 'fronte', 'retro'],
  'estensioni-busto-piegato': ['lato', 'alto'],
  'estensioni-dietro-testa': ['lato', 'fronte', 'retro'],
  'extrarotazioni-braccio-alto': ['lato', 'fronte', 'alto'],
  'extrarotazioni': ['fronte', 'alto'],
  'flessioni-anca-supino': ['lato', 'alto'],
  'french-press-cavo': ['lato', 'fronte'],
  'french-press': ['lato', 'fronte'],
  'hack-squat': ['lato', 'fronte'],
  'hip-thrust': ['lato', 'fronte'],
  'intrarotazioni': ['fronte', 'alto'],
  'lat-machine': ['lato', 'fronte', 'retro'],
  'leg-curl': ['lato', 'alto'],
  'leg-raise': ['lato', 'fronte'],
  'lento-avanti-manubri': ['lato', 'fronte'],
  'panca-bilanciere': ['lato', 'fronte', 'alto'],
  'panca-manubri': ['lato', 'fronte', 'alto'],
  'panca-presa-stretta': ['lato', 'fronte', 'alto'],
  'piegamenti': ['lato', 'fronte', 'alto'],
  'plank': ['lato', 'alto'],
  'preacher-curl': ['lato', 'fronte'],
  'pressa': ['lato', 'alto'],
  'pull-down': ['lato', 'fronte'],
  'pulley-basso': ['lato', 'alto'],
  'push-down-cavo-singolo': ['lato', 'fronte'],
  'push-down': ['lato', 'fronte'],
  'rematore-manubrio': ['lato', 'fronte'],
  'reverse-crunch-incrociato': ['lato', 'fronte'],
  'scrollate-braccia-alte': ['lato', 'fronte', 'retro'],
  'scrollate': ['lato', 'fronte', 'retro'],
  'squat-bulgaro': ['lato', 'fronte'],
  'squat-manubrio': ['lato', 'fronte', 'retro'],
  'stacco-gambe-tese': ['lato', 'fronte'],
  'stacco': ['lato', 'fronte'],
  'step-up': ['lato', 'fronte'],
  'tirate-al-mento': ['lato', 'fronte'],
  'trazioni': ['lato', 'fronte', 'retro']
};
// visteEsercizio('squat-manubrio') -> ['lato', 'fronte', 'retro']     Con quelli già usati dai passi e dagli errori, sempre nell'ordine di LATI.
function visteEsercizio(id) {
  if (!ANIMAZIONI[id]) return [];
  const dette = new Set(VISTE_ESERCIZI[id] ? [...VISTE_ESERCIZI[id], ...Figura.viste(ANIMAZIONI[id])] : [ANIMAZIONI[id].vista]);
  return LATI.map(([v]) => v).filter(v => dette.has(v));
}

// registraEsercizio('squat-manubrio', { vista, fasi, pose, ... }): il formato è in docs/figura.md.
// Non guarda il catalogo: i file dei 29-schede-*.js, dove quasi tutti gli esercizi entrano in catalogo, vengono dopo. Il legame si verifica al primo uso
// (montaFigura) e nelle prove (animazioniSciolte).
function registraEsercizio(id, dati) {
  if (ANIMAZIONI[id]) throw new Error('Esercizio registrato due volte: ' + id);
  ANIMAZIONI[id] = dati;
}
// Le animazioni che non hanno un esercizio in catalogo o una scheda: dev'essere vuoto, un nome qui è un id scritto male.
function animazioniSciolte() {
  return Object.keys(ANIMAZIONI).filter(id => !ESERCIZI[id] || (typeof SCHEDE !== 'undefined' && !SCHEDE[id]));
}
