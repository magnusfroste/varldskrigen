'use strict';
// Shared by Skolappar's small learning games: sound made in the browser, stars kept on the device,
// stations, and a quiz with an explanation after every answer. No speech synthesis, nothing sent anywhere.
const $ = (id) => document.getElementById(id);
const sk = (name, value) => { try { window.skolappar?.event(name, value); } catch { /* the snippet is optional */ } };
const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const fmt = (n, d = 0) => n.toLocaleString('sv-SE', { minimumFractionDigits: d, maximumFractionDigits: d });
function makeStore(prefix) { return { get(k, d) { try { return JSON.parse(localStorage.getItem(prefix + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(prefix + k, JSON.stringify(v)); } catch { /* private mode */ } } }; }

function game({ id, stations }) {
  const store = makeStore(id + ':');
  let ctx = null; let soundOn = store.get('sound', true);
  const audio = () => { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ctx = new AC(); } if (ctx?.state === 'suspended') ctx.resume(); return ctx; };
  function tone(freq, gain = 0.15, dur = 0.2, type = 'sine') {
    if (!soundOn || !audio()) return;
    const o = ctx.createOscillator(); const g = ctx.createGain(); const t = ctx.currentTime;
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.02);
    g.gain.setValueAtTime(gain, t + Math.max(0.03, dur - 0.06)); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const right = () => { tone(660, 0.13, 0.12); setTimeout(() => tone(880, 0.13, 0.2), 110); };
  const wrong = () => tone(210, 0.1, 0.25, 'triangle');
  const fanfare = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.12, 0.22), i * 130));
  const sb = $('sound');
  const showSound = () => { sb.textContent = soundOn ? '🔊' : '🔇'; sb.setAttribute('aria-pressed', String(soundOn)); sb.setAttribute('aria-label', soundOn ? 'Ljud på' : 'Ljud av'); };
  sb.addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn); showSound(); if (!soundOn) sk('sound_off'); }); showSound();

  const stars = store.get('stars', {});
  function showStars() {
    $('score').textContent = `⭐ ${Object.values(stars).reduce((a, b) => a + b, 0)}`;
    for (const s of stations) { const el = $('star-' + s.id); if (el) el.textContent = stars[s.id] ? `${stars[s.id]}/${s.max} ⭐${stars[s.id] >= s.max * 0.8 ? ' · klar ✓' : ''}` : ''; }
  }
  function best(sid, n) { if (n > (stars[sid] || 0)) { stars[sid] = n; store.set('stars', stars); } showStars(); }
  const cleanups = [];
  // the trail: one mark per task in the round (✓ first try, ✗ missed, ↻ a missed one asked again), and the streak
  let trailEl = null; let streak = 0;
  function trail(sid) {
    const scr = $(sid); trailEl = scr?.querySelector('.trail');
    if (scr && !trailEl) { trailEl = document.createElement('p'); trailEl.className = 'trail'; trailEl.setAttribute('aria-label', 'Så har det gått i omgången'); scr.querySelector('h2')?.after(trailEl); }
    if (trailEl) trailEl.innerHTML = ''; streak = 0;
  }
  function mark(ok, again) {
    if (!trailEl) return;
    streak = again ? streak : ok ? streak + 1 : 0;
    trailEl.querySelector('.streak')?.remove();
    const m = document.createElement('span'); m.className = 'm ' + (ok ? 'ok' : 'no') + (again ? ' again' : '');
    m.textContent = again ? (ok ? '↻✓' : '↻✗') : ok ? '✓' : '✗'; m.setAttribute('aria-label', (again ? 'igen, ' : '') + (ok ? 'rätt' : 'fel')); trailEl.append(m);
    if (streak >= 3) trailEl.insertAdjacentHTML('beforeend', `<span class="streak">${streak} i rad</span>`);
  }
  function go(sid) {
    while (cleanups.length) cleanups.pop()();
    document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== sid; });
    $('back').hidden = sid === 'home'; window.scrollTo(0, 0);
    const st = stations.find((s) => s.id === sid);
    if (st) { trail(sid); sk('round_start'); sk('level', stations.indexOf(st) + 1); st.start(); }
  }
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { audio(); go(b.dataset.go); }));
  $('back').addEventListener('click', () => go('home'));
  function feedback(el, ok, html) { el.className = 'feedback ' + (ok ? 'ok' : 'no'); el.innerHTML = html; ok ? right() : wrong(); }
  function finish(sid, got, max, el, text, quiet) {
    best(sid, got); sk('round_done', Math.round(100 * got / max)); if (got === max && !quiet) fanfare();
    const st = stations.find((s) => s.id === sid);
    const can = st?.can ? `<p class="can"><b>Det här kan du nu:</b> ${st.can[0]} <small>(Lgr22 ${st.can[1]})</small></p>` : '';
    const talk = st?.talk ? `<p class="talk"><b>Fråga till klassen:</b> ${st.talk}</p>` : '';
    const next = got >= max * 0.8 ? '<span class="klar">Klar ✓</span> ' : '<span class="klar">Klar vid ' + Math.ceil(max * 0.8) + ' av ' + max + '.</span> ';
    if (el) el.innerHTML = `<div class="done"><b>${got} av ${max}</b> ${text || ''} ${next}${can}${talk}<button class="primary" type="button" data-again>Spela igen</button> <button class="secondary" type="button" data-home>Stationer</button></div>`;
    el?.querySelector('[data-again]')?.addEventListener('click', () => go(sid));
    el?.querySelector('[data-home]')?.addEventListener('click', () => go('home'));
  }
  // choices: a list of buttons, the first answer right; calls back with (ok, firstTry)
  function choices(box, answers, onRight, onWrong) {
    box.innerHTML = ''; let missed = false; let done = false;
    for (const a of shuffle(answers)) {
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = a;
      b.onclick = () => { if (done || b.classList.contains('wrong')) return;
        if (a === answers[0]) { done = true; b.classList.add('right'); onRight(!missed); } else { missed = true; b.classList.add('wrong'); sk('hint'); onWrong?.(); } };
      box.append(b);
    }
  }
  // the quiz station: ten questions from the bank, an explanation after each
  function quiz(bank, n = 8) {
    return { id: 'quiz', max: n, start() {
      const qs = shuffle(bank).slice(0, n); let i = 0; let got = 0;
      const show = () => {
        const again = i >= n; const [q, ...rest] = qs[i]; const answers = rest.slice(0, rest.length - 1); const why = rest[rest.length - 1];
        $('q-count').textContent = again ? 'igen' : `${i + 1}/${n}`; $('q-text').innerHTML = (again ? '<span class="againtag">Tillbaka – du missade den här</span> ' : '') + q; $('q-fb').textContent = ''; $('q-next').hidden = true;
        choices($('q-choices'), answers, (first) => {
          if (first && !again) got++; mark(first, again); if (!first && !again) qs.push(qs[i]); // a miss comes back once, at the end
          feedback($('q-fb'), true, `${first ? 'Rätt!' : 'Där satt den.'} ${why}`); $('q-next').hidden = false;
          $('q-next').textContent = i < qs.length - 1 ? (i + 1 >= n ? 'Ta den igen' : 'Nästa fråga') : 'Se resultatet'; },
          () => feedback($('q-fb'), false, again ? 'Inte riktigt – prova igen.' : 'Inte riktigt – prova igen. Frågan kommer tillbaka i slutet av omgången.'));
      };
      $('q-next').onclick = () => { if (i < qs.length - 1) { i++; show(); return; }
        $('q-count').textContent = ''; $('q-text').textContent = ''; $('q-choices').innerHTML = ''; $('q-next').hidden = true; $('q-fb').textContent = '';
        finish('quiz', got, n, $('q-choices'), got === n ? 'rätt på första försöket – full pott!' : got >= n * 0.7 ? 'rätt på första försöket. Snyggt!' : 'rätt på första försöket. Kör igen – frågorna blandas.'); };
      show();
    } };
  }
  // a station given as { id: 'quiz', bank, n } is the quiz
  for (const st of stations) if (st.bank) Object.assign(st, quiz(st.bank, st.n || 8));
  showStars();
  return { mark, $, sk, tone, right, wrong, fanfare, feedback, finish, choices, quiz, go, cleanups, audio, store };
}
