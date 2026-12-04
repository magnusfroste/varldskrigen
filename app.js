'use strict';
// Världskrigen: the content and the five stations. core.js (stations, stars, sound, quiz, result) is the engine.

const days = (d) => Date.parse(d) / 864e5;
// n items whose dates are at least `gap` days apart, so that the order is never a matter of a few days
function spread(items, n, gap, dateOf = (x) => x[0]) {
  for (let t = 0; t < 300; t++) {
    const out = [];
    for (const it of shuffle(items)) {
      if (out.every((o) => Math.abs(days(dateOf(o)) - days(dateOf(it))) >= gap)) out.push(it);
      if (out.length === n) return out;
    }
  }
  return items.slice(0, n);
}
const byDate = (a, b) => days(a[0]) - days(b[0]);
const quietFb = (el, ok, html) => { el.className = 'feedback ' + (ok ? 'ok' : 'no'); el.innerHTML = html; };

// ---------- Station 1: the timeline – four eras, four events each ----------
const ERAS = [
  { name: 'Vägen till kriget', span: '1919–1939', note: 'Missnöje efter första världskriget, en ekonomisk kris och nya diktaturer – sedan steg för steg mot krig.', ev: [
    ['1919-06-28', 'juni 1919', 'Versaillesfreden: Tyskland förlorar land och ska betala skadestånd.'],
    ['1922-10-28', 'okt 1922', 'Mussolini och fascisterna tar makten i Italien.'],
    ['1923-11-01', '1923', 'Hyperinflation i Tyskland: pengarna blir nästan värdelösa.'],
    ['1929-10-29', 'okt 1929', 'Börskraschen i New York – den stora depressionen börjar.'],
    ['1931-09-18', 'sep 1931', 'Japan ockuperar Manchuriet i Kina.'],
    ['1933-01-30', 'jan 1933', 'Hitler blir rikskansler i Tyskland.'],
    ['1935-10-03', 'okt 1935', 'Italien anfaller Etiopien.'],
    ['1936-07-17', 'juli 1936', 'Spanska inbördeskriget börjar.'],
    ['1938-03-12', 'mars 1938', 'Tyskland tar över Österrike.'],
    ['1938-09-30', 'sep 1938', 'Münchenöverenskommelsen: Tyskland får Sudetområdet i Tjeckoslovakien.'],
    ['1939-03-15', 'mars 1939', 'Tyskland ockuperar resten av Tjeckoslovakien.'],
    ['1939-08-23', 'aug 1939', 'Tyskland och Sovjetunionen sluter Molotov–Ribbentrop-pakten.'],
  ] },
  { name: 'Kriget sprids', span: '1939–1941', note: 'Tyskland vinner snabbt i väster, men anfallet på Sovjetunionen och Japans anfall på USA gör kriget till ett världskrig.', ev: [
    ['1939-09-01', '1 sep 1939', 'Tyskland anfaller Polen. Storbritannien och Frankrike förklarar krig.'],
    ['1939-11-30', 'nov 1939', 'Sovjetunionen anfaller Finland – vinterkriget börjar.'],
    ['1940-04-09', '9 apr 1940', 'Tyskland anfaller Danmark och Norge.'],
    ['1940-06-22', 'juni 1940', 'Frankrike ger upp och ockuperas delvis av Tyskland.'],
    ['1940-09-07', 'sep 1940', 'Tyska flygplan börjar bomba London varje natt.'],
    ['1941-04-06', 'apr 1941', 'Tyskland anfaller Jugoslavien och Grekland.'],
    ['1941-06-22', '22 juni 1941', 'Tyskland anfaller Sovjetunionen.'],
    ['1941-12-07', '7 dec 1941', 'Japan anfaller Pearl Harbor – USA går med i kriget.'],
  ] },
  { name: 'Vändningen', span: '1942–1945', note: 'Från 1942–43 vänder kriget: Axelmakterna förlorar vid Midway, El Alamein och Stalingrad och trängs tillbaka.', ev: [
    ['1942-06-04', 'juni 1942', 'Slaget vid Midway: USA stoppar Japans flotta.'],
    ['1942-11-04', 'nov 1942', 'Slaget vid El Alamein: Tyskland och Italien drivs tillbaka i Nordafrika.'],
    ['1943-02-02', 'feb 1943', 'Den tyska armén vid Stalingrad ger upp.'],
    ['1943-07-10', 'juli 1943', 'De allierade landstiger på Sicilien.'],
    ['1944-06-06', '6 juni 1944', 'D-dagen: de allierade landstiger i Normandie.'],
    ['1945-01-27', '27 jan 1945', 'Sovjetiska soldater befriar Auschwitz.'],
    ['1945-05-08', '8 maj 1945', 'Tyskland kapitulerar – kriget i Europa är slut.'],
    ['1945-08-06', '6 aug 1945', 'USA fäller en atombomb över Hiroshima.'],
  ] },
  { name: 'Efter kriget', span: '1945–1951', note: 'Freden bygger nya institutioner – och en ny delning av världen i öst och väst.', ev: [
    ['1945-10-24', 'okt 1945', 'FN bildas.'],
    ['1946-10-01', 'okt 1946', 'Domarna faller i Nürnbergrättegången mot ledande nazister.'],
    ['1947-06-05', 'juni 1947', 'USA presenterar Marshallplanen för att bygga upp Europa.'],
    ['1948-06-24', 'juni 1948', 'Sovjetunionen spärrar vägarna till Västberlin – Berlinblockaden.'],
    ['1948-12-10', 'dec 1948', 'FN antar den allmänna förklaringen om de mänskliga rättigheterna.'],
    ['1949-04-04', 'apr 1949', 'Nato bildas.'],
    ['1949-10-07', 'okt 1949', 'Östtyskland bildas – Tyskland är nu två stater.'],
    ['1951-04-18', 'apr 1951', 'Kol- och stålunionen bildas – början på dagens EU.'],
  ] },
];

function startTid() {
  let e = 0; let got = 0; let items = []; let locked = false;
  const list = $('tid-list');
  const render = () => {
    list.innerHTML = '';
    for (const it of items) {
      const li = document.createElement('li'); li.className = 'sortitem'; li.dataset.d = it[0];
      li.innerHTML = `<span class="grip" aria-hidden="true">⋮⋮</span><span class="txt">${it[2]}<span class="yr"></span></span>
        <span class="mv"><button type="button" class="up" aria-label="Flytta upp">▲</button><button type="button" class="down" aria-label="Flytta ned">▼</button></span>`;
      li.querySelector('.up').onclick = () => { if (!locked && li.previousElementSibling) list.insertBefore(li, li.previousElementSibling); };
      li.querySelector('.down').onclick = () => { if (!locked && li.nextElementSibling) list.insertBefore(li.nextElementSibling, li); };
      dragSort(list, li, () => locked);
      list.append(li);
    }
  };
  const show = () => {
    const era = ERAS[e]; locked = false;
    items = spread(era.ev, 4, 60);
    while (items.every((x, i) => i === 0 || days(items[i - 1][0]) < days(x[0]))) items = shuffle(items); // never already sorted
    $('tid-count').textContent = `${e + 1}/${ERAS.length}`;
    $('tid-task').innerHTML = `<b>${era.name} (${era.span}).</b> Dra händelserna i ordning – den tidigaste överst.`;
    $('tid-fb').textContent = ''; $('tid-fb').className = 'feedback'; $('tid-check').hidden = false; $('tid-next').hidden = true;
    render();
  };
  $('tid-check').onclick = () => {
    locked = true;
    const now = [...list.children]; const right = [...items].sort(byDate).map((x) => x[0]);
    const wasAt = new Map(now.map((li, i) => [li.dataset.d, i]));
    const ok = now.every((li, i) => li.dataset.d === right[i]);
    if (ok) got++; else sk('hint'); G.mark(ok);
    for (const d of right) list.append(now.find((li) => li.dataset.d === d)); // the right order
    [...list.children].forEach((li, i) => {
      const it = items.find((x) => x[0] === li.dataset.d); const same = wasAt.get(li.dataset.d) === i;
      li.classList.add('shown', same ? 'good' : 'bad');
      li.querySelector('.yr').innerHTML = ` <b>${it[1]}</b> ${same ? '<span class="mark">✓</span>' : `<span class="mark">✗ du hade den på plats ${wasAt.get(li.dataset.d) + 1}</span>`}`;
    });
    feedback($('tid-fb'), ok, ok ? `Rätt ordning! ${ERAS[e].note}` : `Inte riktigt – här är rätt ordning, med årtal. ${ERAS[e].note}`);
    $('tid-check').hidden = true; $('tid-next').hidden = false;
    $('tid-next').textContent = e < ERAS.length - 1 ? 'Nästa period' : 'Se resultatet';
  };
  $('tid-next').onclick = () => {
    if (e < ERAS.length - 1) { e++; show(); return; }
    $('tid-next').hidden = true; $('tid-task').textContent = ''; list.innerHTML = ''; $('tid-fb').className = 'feedback';
    finish('tid', got, ERAS.length, $('tid-fb'), 'perioder i helt rätt ordning.');
  };
  show();
}

// A list item that can be dragged up and down with a finger or a mouse
function dragSort(list, li, isLocked) {
  let drag = null;
  li.addEventListener('pointerdown', (ev) => {
    if (isLocked() || ev.target.closest('button')) return;
    li.setPointerCapture(ev.pointerId); drag = { y0: ev.clientY }; li.classList.add('dragging');
  });
  li.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    let dy = ev.clientY - drag.y0;
    const next = li.nextElementSibling; const prev = li.previousElementSibling;
    if (next && dy > next.getBoundingClientRect().height / 2 + 6) { const h = next.getBoundingClientRect().height + 10; list.insertBefore(next, li); drag.y0 += h; dy -= h; }
    else if (prev && -dy > prev.getBoundingClientRect().height / 2 + 6) { const h = prev.getBoundingClientRect().height + 10; list.insertBefore(prev, li.nextSibling); drag.y0 -= h; dy += h; } // move the neighbour, never the captured item
    li.style.transform = `translateY(${dy}px)`;
  });
  const end = () => { if (!drag) return; drag = null; li.style.transform = ''; li.classList.remove('dragging'); };
  li.addEventListener('pointerup', end); li.addEventListener('pointercancel', end);
}

// ---------- Station 2: what kind of cause? ----------
const KINDS = { eko: 'en ekonomisk orsak', pol: 'en politisk orsak', ide: 'en orsak som bygger på idéer' };
// the question that sorts a card, said when it went into the wrong box
const RULE = {
  eko: 'Fråga dig: handlar kärnan om pengar, jobb, handel eller råvaror? Då är det ekonomi – även om politiker fattade besluten.',
  pol: 'Fråga dig: handlar kärnan om makt, stater, avtal eller beslut? Då är det politik – även om det också kostade pengar eller byggde på idéer.',
  ide: 'Fråga dig: handlar kärnan om en tanke, en tro eller en myt om hur världen är? Då är det idéer – även om de ledde till politiska beslut.',
};
const CAUSES = [
  ['Den stora depressionen efter 1929 gav miljontals arbetslösa i Tyskland.', 'eko', 'Arbetslöshet och fattigdom gjorde att många röstade på partier som lovade snabba lösningar – som nazisterna.'],
  ['Hyperinflationen 1923 gjorde många tyskars sparpengar värdelösa.', 'eko', 'När pengarna förlorade sitt värde tappade många förtroendet för den unga demokratin.'],
  ['Tyskland skulle betala stora skadestånd efter första världskriget.', 'eko', 'Skadestånden var pengar som skulle betalas – en ekonomisk börda som också väckte ilska.'],
  ['Världshandeln krympte när länderna skyddade sina varor med höga tullar.', 'eko', 'Mindre handel gav sämre ekonomi överallt, och länder sökte egna råvaror och marknader.'],
  ['Japan och Tyskland ville komma åt råvaror som olja och järn.', 'eko', 'Krigsmakter och industrier behöver råvaror. Japan saknade egen olja – en orsak till anfallen i Asien.'],
  ['Bankkrisen 1931: banker och företag i Tyskland gick omkull.', 'eko', 'Krisen gjorde depressionen ännu djupare i Tyskland.'],
  ['Versaillesfreden: Tyskland förlorade land och fick bara ha en armé på 100 000 man.', 'pol', 'Gränser och arméns storlek bestämdes i ett fredsavtal mellan stater – politik. Många tyskar ville riva upp avtalet.'],
  ['Nationernas förbund kunde inte stoppa Japan och Italien när de anföll andra länder.', 'pol', 'Samarbetet mellan staterna saknade makt. Diktaturerna såg att de kunde anfalla utan att stoppas.'],
  ['Storbritannien och Frankrike gav efter för Hitlers krav, till exempel i München 1938.', 'pol', 'Eftergiftspolitiken var ett politiskt val för att undvika krig – men Hitler krävde bara mer.'],
  ['Hitler avskaffade demokratin i Tyskland 1933 och styrde som diktator.', 'pol', 'Utan val, fri press och opposition fanns ingen som kunde stoppa hans beslut.'],
  ['Tyskland och Sovjetunionen lovade 1939 att inte anfalla varandra.', 'pol', 'Pakten var ett avtal mellan stater. Den gjorde det möjligt för Hitler att anfalla Polen en vecka senare.'],
  ['USA ville hålla sig utanför konflikterna i Europa.', 'pol', 'Isolationismen var USA:s utrikespolitik under 1930-talet.'],
  ['Nazismens idé om ”livsrum”: att tyskarna behövde erövra mer land i öst.', 'ide', 'Livsrum var en idé i nazismens ideologi – den pekade ut Polen och Sovjetunionen som mål.'],
  ['Rasläran: tanken att människor är olika mycket värda.', 'ide', 'Rasläran är en falsk idé, men den låg bakom både erövringskriget och Förintelsen.'],
  ['Antisemitism – hat mot judar – spreds med propaganda.', 'ide', 'Hat är inte en naturlag. Det spreds med ord, bilder och lögner som upprepades.'],
  ['Fascismen hyllade våld, krig och en stark ledare.', 'ide', 'Fascismen är en ideologi som ser krig som något ädelt och demokrati som svaghet.'],
  ['Extrem nationalism: tanken att den egna nationen står över alla andra.', 'ide', 'Nationalism kan vara stolthet, men i den extrema formen blir andra folk fiender.'],
  ['Dolkstötslegenden: myten att Tyskland inte förlorade första världskriget utan förråddes inifrån.', 'ide', 'En myt är en idé, inte ett faktum. Nazisterna använde den för att skuldbelägga demokrater och judar.'],
];

function startOrsak() {
  const deck = ['eko', 'pol', 'ide'].flatMap((k) => shuffle(CAUSES.filter((c) => c[1] === k)).slice(0, 2));
  const cards = shuffle(deck); const n = cards.length; let i = 0; let got = 0; let answered = false;
  const tally = { eko: 0, pol: 0, ide: 0 };
  const card = $('orsak-card'); const buckets = [...document.querySelectorAll('#orsak .bucket')];
  const showTally = () => document.querySelectorAll('#orsak .tally').forEach((t) => { t.textContent = tally[t.dataset.t] ? `${tally[t.dataset.t]} kort` : ''; });
  const show = () => {
    answered = false; $('orsak-count').textContent = i < n ? `${i + 1}/${n}` : 'igen';
    card.innerHTML = (i >= n ? '<span class="againtag">Tillbaka – du missade det här kortet</span><br>' : '') + cards[i][0]; card.hidden = false; card.className = 'causecard'; card.style.transform = '';
    $('orsak-fb').textContent = ''; $('orsak-fb').className = 'feedback'; $('orsak-next').hidden = true;
    buckets.forEach((b) => { b.disabled = false; b.classList.remove('right', 'wrong'); });
    showTally();
  };
  const answer = (k) => {
    if (answered) return; answered = true;
    const [, right, why] = cards[i]; const ok = k === right; const again = i >= n;
    if (ok && !again) got++; if (!ok) sk('hint'); G.mark(ok, again);
    if (!ok && !again) cards.push(cards[i]); // a missed card comes back once, at the end
    if (!again) tally[right]++; showTally();
    buckets.forEach((b) => { b.disabled = true; if (b.dataset.k === right) b.classList.add('right'); else if (b.dataset.k === k) b.classList.add('wrong'); });
    card.classList.add(ok ? 'good' : 'bad'); card.style.transform = '';
    feedback($('orsak-fb'), ok, ok ? `✓ Rätt – ${KINDS[right]}. ${why}` : `✗ Det här är ${KINDS[right]}, inte ${KINDS[k]}. ${RULE[right]} ${why}${again ? '' : ' <i>Kortet kommer tillbaka i slutet.</i>'}`);
    $('orsak-next').hidden = false; $('orsak-next').textContent = i < cards.length - 1 ? (i + 1 >= n ? 'Ta det igen' : 'Nästa kort') : 'Se resultatet';
  };
  buckets.forEach((b) => { b.onclick = () => answer(b.dataset.k); });
  // drag the card onto a box
  let drag = null;
  card.onpointerdown = (ev) => { if (answered) return; card.setPointerCapture(ev.pointerId); drag = { x: ev.clientX, y: ev.clientY }; card.classList.add('dragging'); };
  card.onpointermove = (ev) => {
    if (!drag) return; card.style.transform = `translate(${ev.clientX - drag.x}px, ${ev.clientY - drag.y}px) rotate(${(ev.clientX - drag.x) / 40}deg)`;
    const over = bucketAt(ev.clientX, ev.clientY); buckets.forEach((b) => b.classList.toggle('over', b === over));
  };
  const drop = (ev) => {
    if (!drag) return; drag = null; card.classList.remove('dragging'); buckets.forEach((b) => b.classList.remove('over'));
    const over = bucketAt(ev.clientX, ev.clientY); if (over) answer(over.dataset.k); else card.style.transform = '';
  };
  const bucketAt = (x, y) => buckets.find((b) => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
  card.onpointerup = drop; card.onpointercancel = () => { drag = null; card.classList.remove('dragging'); card.style.transform = ''; };
  $('orsak-next').onclick = () => {
    if (i < cards.length - 1) { i++; show(); return; }
    $('orsak-next').hidden = true; $('orsak-count').textContent = ''; card.hidden = true; const deckEl = document.querySelector('#orsak .deck'); deckEl.hidden = true; G.cleanups.push(() => { deckEl.hidden = false; }); $('orsak-fb').className = 'feedback'; buckets.forEach((b) => { b.disabled = true; });
    finish('orsak', got, n, $('orsak-fb'), 'rätt sorterade. Orsakerna hänger ihop: krisen gav nazisterna röster, och idéerna styrde vad de gjorde med makten.');
  };
  show();
}

// ---------- Station 3: the Holocaust, step by step ----------
const STEPS = [
  ['1933-04-01', 'april 1933', 'Nazisterna uppmanar till bojkott av judiska affärer. Judar avskedas från statliga jobb.'],
  ['1935-09-15', 'september 1935', 'Nürnberglagarna: judar förlorar sitt fulla medborgarskap och får inte gifta sig med icke-judar.'],
  ['1938-11-09', 'november 1938', 'Novemberpogromen: synagogor bränns, butiker krossas och omkring 30 000 judiska män förs till koncentrationsläger.'],
  ['1939-10-01', 'hösten 1939', 'Människor med funktionsnedsättning börjar mördas i det så kallade T4-programmet.'],
  ['1940-11-15', 'november 1940', 'Warszawas getto stängs. Omkring 400 000 judar spärras in på en liten yta.'],
  ['1941-07-01', 'sommaren 1941', 'Efter anfallet på Sovjetunionen skjuter tyska specialstyrkor judar i massavrättningar.'],
  ['1941-09-19', 'september 1941', 'Judar i Tyskland tvingas bära en gul stjärna på kläderna.'],
  ['1941-12-08', 'december 1941', 'I Chełmno i Polen börjar nazisterna mörda judar med gas.'],
  ['1942-01-20', 'januari 1942', 'Wannseekonferensen: höga nazistiska tjänstemän samordnar mordet på Europas judar.'],
  ['1942-07-22', 'juli 1942', 'Deportationerna från Warszawas getto till förintelselägret Treblinka börjar.'],
  ['1943-04-19', 'april 1943', 'Upproret i Warszawas getto: judiska motståndskämpar gör väpnat motstånd.'],
  ['1943-10-01', 'oktober 1943', 'De flesta av Danmarks judar, omkring 7 000, flyr över Öresund till Sverige.'],
  ['1944-05-15', 'maj–juli 1944', 'Omkring 430 000 judar deporteras från Ungern, de flesta till Auschwitz-Birkenau.'],
  ['1945-01-27', '27 januari 1945', 'Sovjetiska soldater befriar Auschwitz. Dagen är i dag Förintelsens minnesdag.'],
  ['1945-04-15', 'april 1945', 'Brittiska soldater befriar Bergen-Belsen.'],
];

function startSteg() {
  const path = spread(STEPS, 6, 70).sort(byDate); let k = 1; let got = 0;
  const stairs = $('steg-stairs');
  const place = (s, n) => { const li = document.createElement('li'); li.style.setProperty('--n', n); li.innerHTML = `<b>${s[1]}</b> ${s[2]}`; stairs.append(li); };
  stairs.innerHTML = ''; place(path[0], 0);
  const show = () => {
    const cur = path[k - 1]; const right = path[k];
    $('steg-count').textContent = `${k}/${path.length - 1}`; $('steg-fb').textContent = ''; $('steg-fb').className = 'feedback'; $('steg-next').hidden = true;
    $('steg-q').innerHTML = `Efter ${cur[1]} – vad hände härnäst?`;
    // wrong answers: later steps of this path first, then any other step that is clearly not next
    const later = path.slice(k + 1);
    const others = STEPS.filter((s) => !path.includes(s) && (days(s[0]) - days(right[0]) >= 70 || days(s[0]) < days(cur[0])));
    const wrong = [...shuffle(later), ...shuffle(others)].slice(0, 2);
    const label = new Map([right, ...wrong].map((s) => [s[2], s]));
    let missed = false; const told = new Set();
    choices($('steg-choices'), [right[2], ...wrong.map((s) => s[2])], () => {
      if (!missed) got++; G.mark(!missed);
      quietFb($('steg-fb'), true, `✓ Ja – ${right[1]}.`);
      place(right, k); $('steg-choices').innerHTML = ''; $('steg-q').textContent = '';
      $('steg-next').hidden = false; $('steg-next').textContent = k < path.length - 1 ? 'Fortsätt' : 'Avsluta';
    }, () => {
      missed = true;
      const picked = [...$('steg-choices').querySelectorAll('button.wrong')].map((x) => x.innerHTML).find((t) => !told.has(t)); told.add(picked);
      const s = label.get(picked);
      quietFb($('steg-fb'), false, s ? `✗ Inte än – det hände ${s[1]}. ${days(s[0]) < days(cur[0]) ? 'Det var före' : 'Det kom senare än nästa steg'}. Leta efter det som hände närmast efter ${cur[1]}.` : '✗ Inte än – prova igen.');
    });
  };
  $('steg-next').onclick = () => {
    if (k < path.length - 1) { k++; show(); return; }
    $('steg-next').hidden = true; $('steg-count').textContent = '';
    $('steg-fb').className = 'feedback'; $('steg-fb').innerHTML = '';
    $('steg-choices').innerHTML = ''; $('steg-q').textContent = '';
    const el = document.createElement('div'); el.className = 'choices steg-end'; $('steg-stairs').before(el);
    G.cleanups.push(() => el.remove());
    finish('steg', got, path.length - 1, el, 'steg rätt på första försöket.', true);
    window.scrollTo(0, 0);
    el.insertAdjacentHTML('afterbegin', `<div class="remember"><p>Omkring <b>sex miljoner</b> judar mördades i Förintelsen. Nazisterna förföljde och mördade också romer, människor med funktionsnedsättning, politiska motståndare, homosexuella och många andra.</p>
      <p>Varje steg var ett beslut som människor fattade – och människor gjorde motstånd: i gettona, i skogarna, och de som gömde och räddade andra.</p></div>`);
  };
  show();
}

// ---------- Station 4: the source detective ----------
// [kind, what it is, made 1933–1945?, made to influence many?, what it can tell us]
const SOURCES = [
  ['Affisch', 'En nazistisk affisch mot judar, tryckt i Tyskland 1938.', 1, 1, 'Den säger inget sant om judar – men mycket om hur nazisterna spred hat. Propaganda är en bra källa till vad makthavarna ville att folk skulle tro.'],
  ['Tal', 'Hitlers tal i riksdagen 1 september 1939, där han säger att Tyskland bara ”skjuter tillbaka” mot Polen.', 1, 1, 'Polen hade inte anfallit – SS hade iscensatt falska attacker. Talet visar hur kriget rättfärdigades, inte vad som hände.'],
  ['Protokoll', 'Det hemliga protokollet från Wannseekonferensen 1942, skrivet för ett fåtal höga tjänstemän.', 1, 0, 'Ett internt dokument som inte var tänkt för allmänheten. Det använder omskrivningar som ”den slutgiltiga lösningen” – men visar att mordet planerades.'],
  ['Arkiv', 'Ett hemligt arkiv som judar i Warszawas getto samlade 1940–1943 och grävde ned i plåtlådor och mjölkkannor.', 1, 0, 'Syftet var att dokumentera för eftervärlden, inte att övertyga samtiden. En unik källa till livet i gettot, inifrån.'],
  ['Dagbok', 'Anne Franks dagbok, skriven 1942–1944 i ett gömställe i Amsterdam.', 1, 0, 'En dagbok skrivs främst för den som skriver. Den visar hur det var att leva gömd – men bara ur en persons ögon.'],
  ['Vittnesmål', 'En intervju med en kvinna som överlevde Auschwitz, inspelad 1995.', 0, 0, 'Femtio år efteråt kan minnet ha ändrats i detaljer. Men bara de som var där kan berätta hur det kändes – och många vittnesmål stöder varandra.'],
  ['Memoarer', 'Memoarer som en av Hitlers ministrar gav ut 1969, långt efter kriget.', 0, 1, 'Han ville framstå som oskyldig och påstod att han inte visste om folkmordet. Forskare har visat att han visste mer. Läs med stor försiktighet.'],
  ['Tal', 'Winston Churchills tal i det brittiska parlamentet 4 juni 1940: ”Vi ska aldrig ge upp.” Tidningar och radio förde orden vidare till hela landet.', 1, 1, 'Talet ville stärka britternas mod. Tendens betyder inte lögn – det visar hur ledarna ville att folket skulle känna.'],
  ['Brev', 'Ett brev från en tysk soldat på östfronten till sin familj, 1942.', 1, 0, 'Brevet var inte tänkt att påverka många. Men soldaternas brev granskades av censur, så allt kunde inte skrivas.'],
  ['Lärobok', 'En lärobok i historia, utgiven 2021.', 0, 0, 'En andrahandskälla som bygger på forskning. Bra för att få överblick – inte för att se hur det var då.'],
  ['Inlägg', 'Ett inlägg på sociala medier från 2023 som påstår att Förintelsen är ”överdriven”.', 0, 1, 'Säger ingenting om 1940-talet och går emot tusentals dokument, bilder och vittnesmål. Men det är en källa till hur historia förnekas och används i dag.'],
  ['Film', 'Propagandafilmen ”Viljans triumf” från nazisternas partimöte 1934, visad på biografer 1935.', 1, 1, 'Filmen gjordes för att hylla Hitler och visa ett enat Tyskland. Bra källa till nazisternas bild av sig själva.'],
  ['Folkräkning', 'Folkräkningen i Tyskland 1939, där judisk härkomst skrevs upp på ett särskilt kort.', 1, 0, 'Ett myndighetsdokument, inte gjort för att övertyga någon. Det visar hur staten kartlade judar – uppgifter som senare användes i förföljelsen.'],
  ['Rapport', 'En hemlig SS-rapport från 1943 till Heinrich Himmler med siffror om ”evakuerade” judar.', 1, 0, 'Skriven för en enda läsare, inte för att påverka många. Ordet ”evakuerade” döljer att det handlade om mord.'],
  ['Tal', 'Ett tal av en svensk politiker på Förintelsens minnesdag 2025.', 0, 1, 'Talet vill få oss att minnas och dra lärdomar. Det säger mer om hur vi använder historien i dag än om vad som hände då.'],
];

// a worked example before the pupil's own sources: one source, both questions, the reasoning out loud
const EXAMPLE = ['Flygblad', 'Ett flygblad som motståndsgruppen Vita rosen tryckte och spred i München 1942–1943. Det uppmanade tyskarna att göra motstånd mot nazisterna.', [
  ['När gjordes den?', 'Årtalen 1942–1943 ligger mellan 1933 och 1945.', 'Under tiden.'],
  ['Gjordes den för att påverka många?', 'Ett flygblad trycks i många exemplar och delas ut till människor man inte känner.', 'Ja – den har tendens, åt motståndets håll.'],
  ['Vad kan den svara på?', 'Att det fanns tyskar som vågade göra motstånd, och vad de ville att andra skulle tänka.', 'Inte hur många som höll med dem.'],
]];
const HINT = 'Leta efter årtalet i texten: ligger det mellan 1933 och 1945? Fråga sedan vem källan var gjord för – många människor (affischer, tal, filmer, inlägg) eller en eller några få (dagbok, brev, hemliga dokument)?';

function startKalla() {
  const n = 5; const qs = shuffle(SOURCES).slice(0, n); let i = 0; let got = 0; const pick = { tid: null, syfte: null };
  const segs = { tid: $('kalla-tid'), syfte: $('kalla-syfte') };
  const judge = document.querySelector('#kalla .judge'); const hintBox = $('kalla-hintbox');
  G.cleanups.push(() => { judge.hidden = false; hintBox.hidden = true; $('kalla-hint').hidden = false; });
  const ready = () => { $('kalla-check').disabled = pick.tid === null || pick.syfte === null; };
  for (const [key, box] of Object.entries(segs)) {
    box.querySelectorAll('button').forEach((b) => { b.onclick = () => {
      if (b.disabled) return; pick[key] = Number(b.dataset.v);
      box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); ready();
    }; });
  }
  $('kalla-hint').onclick = () => { hintBox.hidden = false; hintBox.textContent = HINT; $('kalla-hint').hidden = true; sk('hint'); };
  const example = () => {
    const [kind, text, steps] = EXAMPLE;
    $('kalla-count').textContent = 'exempel'; judge.hidden = true; $('kalla-check').hidden = true; $('kalla-hint').hidden = true; hintBox.hidden = true;
    $('kalla-src').innerHTML = `<span class="kind">Exempel · ${kind}</span><p>${text}</p>`;
    $('kalla-fb').className = 'feedback'; $('kalla-fb').innerHTML = `<p class="exhead">Så granskar en detektiv – tre frågor:</p><ol class="worked">${steps.map(([q, how, ans]) => `<li><b>${q}</b> ${how} <b>${ans}</b></li>`).join('')}</ol>`;
    $('kalla-next').hidden = false; $('kalla-next').textContent = 'Nu är det din tur';
    $('kalla-next').onclick = () => { judge.hidden = false; $('kalla-next').onclick = next; show(); };
  };
  const show = () => {
    const [kind, text] = qs[i]; pick.tid = pick.syfte = null; const again = i >= n;
    $('kalla-count').textContent = again ? 'igen' : `${i + 1}/${n}`;
    $('kalla-src').innerHTML = `${again ? '<span class="againtag">Tillbaka – du missade den här</span> ' : ''}<span class="kind">${kind}</span><p>${text}</p>`;
    for (const box of Object.values(segs)) box.querySelectorAll('button').forEach((x) => { x.setAttribute('aria-pressed', 'false'); x.disabled = false; x.classList.remove('right', 'wrong'); });
    $('kalla-fb').innerHTML = ''; $('kalla-fb').className = 'feedback'; $('kalla-check').hidden = false; $('kalla-next').hidden = true;
    $('kalla-hint').hidden = false; hintBox.hidden = true; ready();
  };
  $('kalla-check').onclick = () => {
    const [, , then, infl, why] = qs[i]; const again = i >= n;
    const a = pick.tid === then; const b = pick.syfte === infl; if (a && b && !again) got++; if (!(a && b)) sk('hint'); G.mark(a && b, again);
    if (!(a && b) && !again) qs.push(qs[i]); // a missed source comes back once, at the end
    const mark = (box, rightV, ok) => box.querySelectorAll('button').forEach((x) => { x.disabled = true; if (Number(x.dataset.v) === rightV) x.classList.add('right'); else if (!ok && x.getAttribute('aria-pressed') === 'true') x.classList.add('wrong'); });
    mark(segs.tid, then, a); mark(segs.syfte, infl, b);
    const line = (ok, t) => `<li>${ok ? '✓' : '✗'} ${t}</li>`;
    feedback($('kalla-fb'), a && b, `<ul class="verdict">${line(a, then ? 'Gjord under tiden.' : 'Gjord senare.')}${line(b, infl ? 'Gjord för att påverka många – den har tendens.' : 'Inte gjord för att påverka många.')}</ul><p>${a && b ? '' : 'Så här: '}${why}${a && b || again ? '' : ' <i>Källan kommer tillbaka i slutet.</i>'}</p>`);
    $('kalla-check').hidden = true; $('kalla-hint').hidden = true; hintBox.hidden = true; $('kalla-next').hidden = false;
    $('kalla-next').textContent = i < qs.length - 1 ? (i + 1 >= n ? 'Ta den igen' : 'Nästa källa') : 'Se resultatet';
  };
  const next = () => {
    if (i < qs.length - 1) { i++; show(); return; }
    $('kalla-next').hidden = true; $('kalla-count').textContent = ''; $('kalla-hint').hidden = true; $('kalla-src').innerHTML = '<span class="kind">Klart</span><p>Ingen källa är värdelös – frågan är vad den kan svara på.</p>';
    judge.hidden = true;
    $('kalla-fb').className = 'feedback'; finish('kalla', got, n, $('kalla-fb'), 'källor helt rätt bedömda på första försöket.');
  };
  example();
}

// ---------- Station 5: what it led to ----------
// [what happened, what it led to, why, group – never two of a group in one round, they could be mixed up]
const PAIRS = [
  ['Ledande nazister hade begått brott mot mänskligheten', 'Nürnbergrättegången 1945–1946', 'För första gången ställdes ledare inför en internationell domstol för krigsförbrytelser och brott mot mänskligheten.', 'a'],
  ['Världen ville förhindra ett nytt världskrig', 'FN bildas 1945', 'FN skulle lösa konflikter genom samtal i stället för krig – med säkerhetsrådet som kan besluta om åtgärder.', 'b'],
  ['Förintelsen visade att en stat kunde planera ett folkmord', 'FN:s folkmordskonvention 1948', 'Ordet folkmord fanns knappt före kriget. Konventionen gör folkmord till ett brott som länder lovar att förebygga och straffa.', 'c'],
  ['Människors grundläggande rättigheter hade trampats på', 'Allmänna förklaringen om de mänskliga rättigheterna 1948', 'Förklaringen säger att alla människor föds fria och lika i värde och rättigheter.', 'c'],
  ['Städer och fabriker i Europa låg i ruiner', 'Marshallplanen: stöd från USA för att bygga upp Europa', 'USA gav pengar och varor till Västeuropa från 1948 – också för att stoppa kommunismens inflytande.', 'd'],
  ['USA och Sovjetunionen misstrodde varandra', 'Kalla kriget och järnridån genom Europa', 'De forna allierade blev rivaler, och Europa delades i ett östblock och ett västblock.', 'e'],
  ['Tyskland ockuperades av fyra segrarmakter', 'Tyskland delas 1949 i Västtyskland och Östtyskland', 'Zonerna i väst blev Västtyskland, den sovjetiska zonen blev Östtyskland. Landet enades igen först 1990.', 'e'],
  ['Atombomberna över Hiroshima och Nagasaki 1945', 'Kapprustning med kärnvapen', 'Sovjetunionen provsprängde sin första atombomb 1949, och stormakterna byggde allt fler kärnvapen.', 'e'],
  ['Polens gränser flyttades västerut 1945', 'Miljontals tyskar fördrevs från områden i öst', 'Folkfördrivningar: människor tvingades lämna hem där deras familjer bott i generationer.', 'f'],
  ['Storbritannien och Frankrike var försvagade efter kriget', 'Kolonier i Asien och Afrika blev självständiga', 'Indien blev självständigt 1947, och under de följande decennierna många fler länder.', 'g'],
  ['Länder i Västeuropa ville göra krig mellan sig omöjligt', 'Kol- och stålunionen 1951 – början på EU', 'Med kol och stål under gemensam kontroll kunde Frankrike och Tyskland inte rusta i hemlighet mot varandra.', 'b'],
  ['Överlevande och eftervärlden ville att offren aldrig skulle glömmas', 'Minnesplatser och Förintelsens minnesdag 27 januari', 'Lägren blev minnesplatser och museer, och FN gjorde 27 januari till internationell minnesdag.', 'h'],
];

function startFoljd() {
  const round = []; const used = new Set();
  for (const p of shuffle(PAIRS)) { if (!used.has(p[3])) { round.push(p); used.add(p[3]); } if (round.length === 4) break; }
  let sel = null; let done = 0; let got = 0; const missed = new Set();
  const left = $('foljd-left'); const right = $('foljd-right');
  left.innerHTML = ''; right.innerHTML = ''; $('foljd-done').innerHTML = ''; $('foljd-fb').textContent = ''; $('foljd-fb').className = 'feedback';
  const count = () => { $('foljd-count').textContent = `${done}/${round.length}`; };
  const mk = (box, text, idx, side) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pcard'; b.dataset.i = idx; b.dataset.side = side;
    b.innerHTML = `<span class="badge" aria-hidden="true"></span><span>${text}</span>`; b.setAttribute('aria-pressed', 'false');
    b.onclick = () => tap(b); box.append(b); return b;
  };
  round.forEach((p, i) => mk(left, p[0], i, 'L'));
  shuffle(round.map((p, i) => [p[1], i])).forEach(([t, i]) => mk(right, t, i, 'R'));
  const all = () => [...left.children, ...right.children];
  const tap = (b) => {
    if (b.classList.contains('matched')) return;
    if (!sel || sel.dataset.side === b.dataset.side) {
      all().forEach((x) => { x.classList.remove('sel', 'wrong'); x.setAttribute('aria-pressed', 'false'); });
      sel = b; b.classList.add('sel'); b.setAttribute('aria-pressed', 'true'); return;
    }
    const L = sel.dataset.side === 'L' ? sel : b; const R = L === sel ? b : sel; sel = null;
    all().forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); });
    const i = Number(L.dataset.i);
    if (Number(R.dataset.i) === i) {
      done++; if (!missed.has(i)) got++; G.mark(!missed.has(i));
      for (const x of [L, R]) { x.classList.add('matched'); x.querySelector('.badge').textContent = `${done} ✓`; x.setAttribute('aria-label', `Par ${done}: ${x.textContent.replace(/^\d+ ✓/, '')}`); }
      feedback($('foljd-fb'), true, `✓ Par ${done}: ${round[i][2]}`); count();
      if (done === round.length) finish('foljd', got, round.length, $('foljd-done'), 'par rätt på första försöket.');
    } else {
      missed.add(i); sk('hint');
      for (const x of [L, R]) x.classList.add('wrong');
      feedback($('foljd-fb'), false, `✗ Inte det paret. Fråga dig: ledde ”${round[i][0]}” verkligen till ”${round[Number(R.dataset.i)][1]}”? Prova en annan följd.`);
    }
  };
  count();
}

// ---------- The final quiz: [question, right, three wrong, why] ----------
const BANK = [
  ['När började andra världskriget i Europa?', '1 september 1939', '28 juli 1914', '7 december 1941', '30 januari 1933', 'Tyskland anföll Polen. Två dagar senare förklarade Storbritannien och Frankrike krig mot Tyskland.'],
  ['Vilka var de viktigaste axelmakterna?', 'Tyskland, Italien och Japan', 'Tyskland, Sovjetunionen och Japan', 'Italien, Frankrike och Japan', 'Tyskland, Storbritannien och Italien', 'Mot dem stod de allierade, med bland andra Storbritannien, Sovjetunionen och USA.'],
  ['Vad var Förintelsen?', 'Nazitysklands planerade folkmord på Europas judar', 'Ett slag på östfronten', 'Bombningarna av tyska städer', 'Fredsavtalet 1945', 'Omkring sex miljoner judar mördades – i massavrättningar, getton och förintelseläger.'],
  ['Vad var Gulag?', 'Sovjetunionens system av fångläger med tvångsarbete', 'Ett tyskt förintelseläger', 'En allierad armé', 'Ett fredsavtal', 'Miljontals människor sattes i Gulag, särskilt under Stalin. Många dog av svält, kyla och hårt arbete.'],
  ['Vilka förföljdes och mördades av nazisterna, förutom judar?', 'Romer, människor med funktionsnedsättning och politiska motståndare', 'Bara fiendesoldater i strid', 'Ingen annan grupp', 'Bara människor som bodde i Storbritannien', 'Också homosexuella, Jehovas vittnen och miljontals sovjetiska krigsfångar och polska civila drabbades.'],
  ['Vad innebar Nürnberglagarna 1935?', 'Judar förlorade sitt fulla medborgarskap och fick inte gifta sig med icke-judar', 'De var fredsavtalet efter kriget', 'Kvinnor fick rösträtt', 'De gav krigsfångar rättigheter', 'Lagarna gjorde utestängningen av judar till lag – flera år innan morden började.'],
  ['Vad hände vid Wannseekonferensen i januari 1942?', 'Höga nazister samordnade mordet på Europas judar', 'Hitler blev rikskansler', 'Tyskland kapitulerade', 'De allierade planerade D-dagen', 'Massmorden hade redan börjat. Mötet handlade om att organisera dem i hela Europa.'],
  ['Varför är 27 januari Förintelsens minnesdag?', 'Den dagen 1945 befriades Auschwitz', 'Då slutade kriget i Europa', 'Då bildades FN', 'Då började kriget', 'Sovjetiska soldater kom till Auschwitz-Birkenau den 27 januari 1945. Över en miljon människor hade mördats där.'],
  ['Vad hände på D-dagen, 6 juni 1944?', 'De allierade landsteg i Normandie i Frankrike', 'Japan anföll Pearl Harbor', 'Tyskland anföll Sovjetunionen', 'Berlin föll', 'Landstigningen öppnade en front i väst – Tyskland fick nu kriga på två håll.'],
  ['Vilket slag ses ofta som vändpunkten på östfronten?', 'Stalingrad 1942–1943', 'Slaget om Storbritannien', 'Midway', 'Normandie', 'En hel tysk armé gav upp i februari 1943. Efter det trängdes Tyskland tillbaka i öst.'],
  ['Hur var Sverige med i kriget?', 'Neutralt – men sålde järnmalm till Tyskland och lät tyska soldater resa genom landet', 'Allierat med Tyskland', 'Ockuperat av Tyskland', 'I krig på de allierades sida', 'Neutraliteten innebar eftergifter. Senare i kriget tog Sverige emot flyktingar, till exempel från Danmark.'],
  ['Vad gjorde Raoul Wallenberg 1944?', 'Räddade tusentals judar i Budapest med svenska skyddspass', 'Ledde Sveriges armé', 'Förhandlade fram Versaillesfreden', 'Grundade FN', 'Han greps av sovjetisk militär 1945 och kom aldrig tillbaka.'],
  ['Vad hände med Danmarks judar i oktober 1943?', 'De flesta, omkring 7 000, flydde över Öresund till Sverige', 'Alla deporterades', 'De flydde till Norge', 'Ingenting hände', 'Danskar varnade och gömde dem, och fiskebåtar tog dem över sundet. Ett exempel på motstånd.'],
  ['Vad var upproret i Warszawas getto 1943?', 'Judiskt väpnat motstånd mot deportationerna till förintelselägren', 'Ett polskt anfall på Sovjetunionen', 'En tysk militärövning', 'Ett fredsmöte', 'Motståndskämparna höll ut i nästan en månad mot en mycket starkare tysk styrka.'],
  ['Vad var Versaillesfreden?', 'Fredsavtalet efter första världskriget', 'Fredsavtalet efter andra världskriget', 'Ett avtal mellan Hitler och Stalin', 'FN:s grundlag', 'Många tyskar tyckte att freden var orättvis, och nazisterna lovade att riva upp den.'],
  ['Vad var Molotov–Ribbentrop-pakten 1939?', 'Ett avtal där Tyskland och Sovjetunionen lovade att inte anfalla varandra', 'Ett fredsavtal mellan Tyskland och Polen', 'Ett avtal om att bilda FN', 'Ett handelsavtal mellan USA och Japan', 'I ett hemligt tillägg delade de upp Östeuropa mellan sig. En vecka senare anföll Tyskland Polen.'],
  ['Vad var eftergiftspolitiken?', 'Att Storbritannien och Frankrike gav efter för Hitlers krav för att undvika krig', 'Tysklands skadestånd efter första världskriget', 'USA:s lån till Europa', 'Sovjetunionens plan för kriget', 'Mest känt är Münchenöverenskommelsen 1938. Hitler krävde bara mer.'],
  ['Hur slutade kriget i Asien?', 'Japan kapitulerade 1945 efter atombomberna och Sovjetunionens anfall', 'Japan vann kriget', 'Kina kapitulerade', 'Kriget i Asien slutade redan 1939', 'Japan kapitulerade i augusti och skrev under den 2 september 1945 – då var andra världskriget slut.'],
  ['Vad betyder det att en källa har tendens?', 'Den vill få mottagaren att tro eller tycka något', 'Den är gammal', 'Den är skriven för hand', 'Den är alltid falsk', 'En källa med tendens kan ändå vara användbar – propaganda visar till exempel vad makthavarna ville.'],
  ['Vilken källa berättar inifrån om att leva gömd 1942–1944?', 'Anne Franks dagbok', 'En lärobok från 2021', 'En film från 1990-talet', 'Ett blogginlägg från i fjol', 'Dagboken skrevs under tiden, av någon som var där. Det gör den till en förstahandskälla.'],
  ['Vad kallas det när någon påstår att Förintelsen inte hänt?', 'Förintelseförnekelse', 'Källkritik', 'Neutralitet', 'Eftergiftspolitik', 'Förnekelse går emot en enorm mängd källor: dokument, foton och vittnesmål från överlevande, förövare och befriare.'],
  ['Över vilka städer fälldes atombomberna 1945?', 'Hiroshima och Nagasaki', 'Tokyo och Kyoto', 'Berlin och Dresden', 'Pearl Harbor och Manila', 'Bomberna fälldes 6 och 9 augusti 1945 och dödade över hundra tusen människor.'],
  ['Varför bildades FN 1945?', 'För att bevara fred och säkerhet i världen', 'För att styra det ockuperade Tyskland', 'För att ersätta Nato', 'För att dela upp kolonierna', 'FN:s stadga skrevs under i juni 1945, och organisationen började sitt arbete i oktober samma år.'],
  ['Vad hände i Nürnbergrättegången?', 'Ledande nazister ställdes inför rätta för krigsförbrytelser och brott mot mänskligheten', 'Tyskland och Sovjetunionen slöt fred', 'Hitler dömdes till fängelse', 'De allierade delade upp Berlin', 'Hitler hade tagit sitt liv. Tolv av de åtalade dömdes till döden.'],
  ['Varför fick nazisterna fler röster i början av 1930-talet?', 'Depressionen gav massarbetslöshet och många ville ha snabba lösningar', 'Tyskland hade vunnit första världskriget', 'Alla andra partier var förbjudna redan då', 'Hitler lovade fred med alla grannländer', 'I valet i juli 1932 blev nazisterna största parti. I januari 1933 blev Hitler rikskansler.'],
  ['Ungefär hur många människor dog i andra världskriget?', 'Omkring 70–85 miljoner', 'Omkring en miljon', 'Omkring tio miljoner', 'Omkring 500 miljoner', 'Siffrorna är uppskattningar. De flesta som dog var civila, inte soldater.'],
  ['Vilket land förlorade flest människor i kriget?', 'Sovjetunionen', 'Storbritannien', 'USA', 'Frankrike', 'Omkring 27 miljoner sovjetiska medborgare dog – soldater och civila.'],
  ['Vad hände 9 april 1940?', 'Tyskland anföll Danmark och Norge', 'Tyskland anföll Sverige', 'Finland anföll Sovjetunionen', 'Frankrike kapitulerade', 'Danmark ockuperades på några timmar. Norge kämpade i två månader.'],
];

const G = game({ id: 'varldskrigen', stations: [
  { id: 'tid', max: 4, start: startTid,
    can: ['Du kan ordna viktiga händelser från 1919 till 1951 och se hur en kris blev ett världskrig och sedan en ny världsordning.', 'HI.7-9.2.2'],
    talk: 'Vilken händelse före 1939 var den sista chansen att stoppa kriget – och varför tror du det?' },
  { id: 'orsak', max: 6, start: startOrsak,
    can: ['Du kan skilja ekonomiska, politiska och idémässiga orsaker till kriget och se hur nationalism och diktatur drev fram det.', 'HI.7-9.2.1, HI.7-9.2.2'],
    talk: 'Vilken sorts orsak väger tyngst – ekonomin, politiken eller idéerna? Motivera med ett av korten.' },
  { id: 'steg', max: 5, start: startSteg,
    can: ['Du kan förklara hur Förintelsen trappades upp steg för steg, från utestängning till folkmord – och att människor gjorde motstånd.', 'HI.7-9.2.2'],
    talk: 'Vid vilket steg tror du att vanliga människor hade kunnat säga ifrån – och vad gjorde det svårt?' },
  { id: 'kalla', max: 5, start: startKalla,
    can: ['Du kan granska en källa: när den gjordes, om den vill påverka och vilken fråga den kan svara på.', 'HI.7-9.2.3'],
    talk: 'Kan en nazistisk propagandaaffisch vara en bra källa? Till vilken fråga i så fall?' },
  { id: 'foljd', max: 4, start: startFoljd,
    can: ['Du kan förklara hur krigets följder – FN, mänskliga rättigheter, kalla kriget och EU – formar världen i dag.', 'HI.7-9.2.2'],
    talk: 'Vilken av följderna märks mest i ditt liv i dag? Förklara hur.' },
  { id: 'quiz', bank: BANK, n: 8,
    can: ['Du kan berätta om andra världskrigets orsaker, förlopp och följder, om Förintelsen och om hur källor granskas.', 'HI.7-9.2.1–2.3'],
    talk: 'Sverige var neutralt men sålde järnmalm till Tyskland. Hur såg en svensk regering på det då – och hur ser vi på det i dag?' },
] });
const { feedback, finish, choices } = G;
