// What each picture does when it is pressed: the boy kicks the ball, the apple is bitten, the train says toot toot.
// The moving parts are x-<picture>-<part>.webp, cut by docs/stickers/layers.py. 1em = 1% of the height of the picture, so that
// an act looks the same on every screen. The children, the motorcycle and the helicopter are films: f-<picture>.webp holds the frames, eight in
// a row, and site/films.js their times; docs/stickers/film.py draws both. Sounds: docs/sounds.md. Points (x, y) are percentages of the picture.
{
  const src = (f) => `assets/img/${f}.webp`;
  const films = window.films || {};
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const pose = (x = 0, y = 0, r = 0, sx = 1, sy = sx) => ({ transform: `translate(${x}em,${y}em) rotate(${r}deg) scale(${sx},${sy})` });

  // Parts: [name, x, y the part turns around, 1 = behind the base]. `mouth`: x, y, width, height of the mouth, inside `in`.
  const parts = {
    cat: { parts: [['tail', 72, 88, 1], ['head', 45, 52]], mouth: [50, 40.5, 10, 9] },
    dog: { parts: [['tail', 18, 74, 1], ['head', 58, 44]], mouth: [64, 29, 12, 10] },
    lion: { parts: [['tail', 24, 93, 1], ['head', 57, 66]], mouth: [64, 46, 13, 10] },
    elephant: { parts: [['head', 55, 56]], mouth: [61, 46, 10, 8] },
    monkey: { parts: [['tail', 80, 72, 1], ['head', 48, 54]], mouth: [55, 43, 13, 9] },
    rabbit: { parts: [['head', 60, 64]], mouth: [65, 54, 13, 8] },
    cow: { parts: [['tail', 18, 87, 1], ['head', 55, 56]], mouth: [62, 48, 13, 8] },
    sheep: { parts: [['head', 52, 55]], mouth: [60, 45, 10, 8] },
    duck: { parts: [['head', 52, 56]], mouth: [60, 42, 15, 9] },
    frog: { parts: [['head', 51, 53]], mouth: [57, 35, 21, 12] },
    turtle: { parts: [['head', 68, 47]], mouth: [77, 34, 12, 8] },
    teddy: { parts: [['head', 52, 53]] },
    'k-ball': { parts: [['ball', 89, 60]] },
    fire: { parts: [['ladder', 84, 28]] },
    plane: { parts: [['prop', 17, 51.5]] },
    rocket: { parts: [['flame', 34, 66, 1]] },
    bicycle: { parts: [] },
  };
  const hearts = '<svg viewBox="0 0 32 30"><path d="M16 29C5 21 1 15 1 9a8 8 0 0 1 15-4 8 8 0 0 1 15 4c0 6-4 12-15 20z" fill="#fa17a2"/><path d="M6 9a4 4 0 0 1 4-4" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
  const note = '<svg viewBox="0 0 30 32"><path d="M11 25V6l15-4v19" fill="none" stroke="#7b0192" stroke-width="3.4"/><ellipse cx="7" cy="26" rx="5.5" ry="4.5" fill="#7b0192"/><ellipse cx="22" cy="22" rx="5.5" ry="4.5" fill="#fa17a2"/></svg>';
  const star = '<svg viewBox="0 0 32 32"><path d="M16 1l4.4 10 10.6 1-8 7.2 2.4 10.800L16 24.4 6.6 30 9 19.2 1 12l10.6-1z" fill="#fa9507"/></svg>';
  const drop = '<svg viewBox="0 0 20 28"><path d="M10 1c5 8 9 12 9 17a9 9 0 0 1-18 0C1 13 5 9 10 1z" fill="#4db8f0"/><path d="M5 18a5 5 0 0 0 3 5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
  const spokes = `<svg viewBox="-50 -50 100 100">${[0, 36, 72, 108, 144].map((a) => `<path d="M-50 0H50" stroke="#c9c5d2" stroke-width="3.4" transform="rotate(${a})"/>`).join('')}</svg>`;
  const lock = (part) => `<svg viewBox="0 0 100 130">${part === 'bow' ? '<path d="M24 66V40a26 26 0 0 1 52 0v26" fill="none" stroke="#a9a4b5" stroke-width="13"/><path d="M27 60V40a23 23 0 0 1 12-20" fill="none" stroke="#e6e3ee" stroke-width="4" stroke-linecap="round"/>'
    : '<rect x="6" y="56" width="88" height="70" rx="17" fill="#7b0192"/><rect x="13" y="62" width="74" height="24" rx="12" fill="#a53cc0" opacity=".6"/><circle cx="50" cy="86" r="10" fill="#33003f"/><path d="M50 88l7 23H43z" fill="#33003f"/>'}</svg>`;
  const smile = '<svg viewBox="0 0 200 110"><path d="M6 14Q100-8 194 14 184 106 100 106 16 106 6 14z" fill="#7a1420"/><path d="M50 100q50-36 100 0-22 8-50 8t-50-8z" fill="#f2777c"/><path d="M14 17Q100-2 186 17q-2 26-12 34-74-14-148 0-10-8-12-34z" fill="#fffdf6"/><path d="M45 12v35M74 9v35M100 8v35M126 9v35M155 12v35" stroke="#e3dccd" stroke-width="2.5"/><path d="M6 14Q100-8 194 14 184 106 100 106 16 106 6 14z" fill="none" stroke="#f08a9b" stroke-width="7" stroke-linejoin="round"/></svg>';

  // The frames of a film; under them the lower part of the still picture, which does not move.
  const rows = (f) => Math.ceil(f.n / (f.cols || 8));
  const strip = (name, f) => `${f.low < 100 ? `<img class="still" src="${src(`g-${name}`)}" alt="" style="position:absolute;inset:0;clip-path:inset(${f.low - .4}% 0 0 0)">` : ''}<span class="film" style="left:${f.box[0]}%;top:${f.box[1]}%;width:${f.box[2]}%;height:${f.box[3]}%"><img src="${src(`f-${name}`)}" alt="" style="width:${(f.cols || 8) * 100}%;height:${rows(f) * 100}%"></span>`;

  // One picture on the page. `play` runs its act and says how long it takes.
  const mount = (box, name, audio) => {
    const plan = parts[name], film = films[name], root = document.createElement('span');
    const layer = ([p, x, y, back]) => {
      const img = `<img src="${src(`x-${name}-${p}`)}" alt="">`, m = p === 'head' && plan.mouth;
      return `<span class="part" data-p="${p}" style="transform-origin:${x}% ${y}%${back ? '' : ';z-index:2'}">${img}${m ? `<img class="mouth" src="${src(`x-${name}-head`)}" alt="" style="transform-origin:${m[0]}% ${m[1] - m[3] * .55}%;--m:radial-gradient(${m[2]}% ${m[3]}% at ${m[0]}% ${m[1]}%,#000 62%,transparent)">` : ''}</span>`;
    };
    root.className = 'act';
    root.innerHTML = `<span class="body"><img class="full" src="${src(`g-${name}`)}" alt="">${plan ? `<span class="cut">${plan.parts.map(layer).join('')}${film ? '' : `<img class="base" src="${src(`x-${name}-base`)}" alt="">`}</span>` : ''}${film ? strip(name, film) : ''}</span>`;
    box.replaceChildren(root);
    const body = root.firstChild, full = root.querySelector('.full'), running = new Set(), timers = new Set(), extra = new Set();
    let busy = 0, bites = 0, gone = false;
    const fit = () => {
      const w = full.naturalWidth, h = full.naturalHeight, r = box.getBoundingClientRect();
      if (!w || !box.clientWidth) return;
      const k = Math.min(box.clientWidth / w, box.clientHeight / h);
      root.style.cssText = `width:${w * k}px;height:${h * k}px;font-size:${h * k / 100}px`;
    };
    full.addEventListener('load', fit); fit();
    const watch = 'ResizeObserver' in window && new ResizeObserver(fit);
    if (watch) watch.observe(box);

    const s = {
      root, body, wide: () => full.naturalWidth / full.naturalHeight * 100,      // width of the picture in em
      part: (p) => root.querySelector(`[data-p="${p}"]`),
      to: (el, frames, ms, o = {}) => {
        // `each`: the easing is of every step, not of the whole, so the offsets are the real times.
        if (o.each) { frames = frames.map((k) => ({ easing: o.each, ...k })); o = { easing: 'linear', ...o }; }
        const { each, ...rest } = o, a = el.animate(frames, { duration: ms, easing: 'ease-in-out', ...rest });
        running.add(a); a.onfinish = () => { if (o.fill !== 'forwards') running.delete(a); if (o.gone) { el.remove(); extra.delete(el); } };
        return a;
      },
      at: (ms, f) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms); timers.add(t); },
      // Something small that comes, moves and leaves: a heart, a drop, a puff. Its place is the middle, in % of the picture.
      bit: (kind, html, x, y, size, frames, ms, o = {}) => {
        const b = document.createElement('i');
        b.className = `bit ${kind}`; b.innerHTML = html;
        b.style.cssText = `left:${x}%;top:${y}%;width:${size}em;height:${o.high || size}em;margin:${-(o.high || size) / 2}em 0 0 ${-size / 2}em;${o.css || ''}`;
        (o.on || body)[o.first ? 'prepend' : 'append'](b); extra.add(b);
        s.to(b, frames.map((x) => ({ opacity: 1, ...x })), ms, { easing: 'linear', fill: 'forwards', gone: 1, ...o.anim, delay: o.after || 0 });   // hidden until its turn
        return b;
      },
      sound: (k, after = 0, rate = 1) => audio.sound(k, after / 1000, rate),
      long: (k, other = 1500) => (audio.length(k) * 1000 || other),
      curve: (k) => audio.curve(k),
      beats: (k, other = [0]) => audio.beats(k) || other,
    };
    // Runs the film and says how long it is; the pictures of a ride turn as long as `ms`.
    s.film = (ms, after = 0) => {
      const cols = film.cols || 8, once = film.seq.reduce((n, x) => n + x[1], 0), all = ms || once, keys = [];
      const place = (i) => `translate(${-(i % cols) / cols * 100}%,${-Math.floor(i / cols) / rows(film) * 100}%)`;
      for (let t = 0; t < once; ) for (const [i, d] of film.seq) { keys.push({ transform: place(i), offset: t / once, easing: 'steps(1,end)' }); t += d; }
      keys.push({ ...keys[ms ? 0 : keys.length - 1], offset: 1 });
      s.to(root.querySelector('.film img'), keys, once, { delay: after, easing: 'linear', iterations: Math.max(1, Math.round(all / once)) });
      return all;
    };
    // The mouth follows the loudness of the sound; without the sound data it just opens and closes.
    s.talk = (k, after = 0, wide = .5) => {
      const m = root.querySelector('.mouth'), c = s.curve(k);
      if (!m) return;
      const loud = c || [0, 1, .6, 1, .3, 0];
      s.to(m, [0, ...loud, 0].map((v) => ({ transform: `scale(${1 + v * wide * .25},${1 + v * wide})` })), s.long(k), { delay: after, easing: 'linear' });
    };
    s.cry = (word, after = 0, ms = 1500) => {
      const b = document.createElement('b');
      b.className = 'cry'; b.textContent = word; root.append(b); extra.add(b);
      s.to(b, [{ transform: 'translate(-50%,40%) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.15)', opacity: 1, offset: .14 }, { transform: 'translate(-50%,0) scale(1)', opacity: 1, offset: .24 },
        { transform: 'translate(-50%,-6%) scale(1)', opacity: 1, offset: .85 }, { transform: 'translate(-50%,-30%) scale(.9)', opacity: 0 }], ms, { delay: after, fill: 'forwards', gone: 1 });
    };
    s.puff = (x, y, after = 0, up = 1, css) => s.bit('puff', '', x, y, 11, [{ ...pose(0, 0, 0, .3), opacity: .95 }, { ...pose(5, -13 * up, 0, 1.1), opacity: .85, offset: .5 }, { ...pose(12, -24 * up, 0, 1.7), opacity: 0 }], 1100, { after, css });
    s.rings = (x, y, after = 0, n = 3, on) => { for (let k = 0; k < n; k++) s.bit('ring', '', x, y, 16, [{ ...pose(0, 0, 0, .3), opacity: .9 }, { ...pose(0, 0, 0, 3), opacity: 0 }], 800, { after: after + k * 190, on }); };
    s.burst = (html, x, y, after = 0, n = 6, far = 30, size = 9) => {
      for (let k = 0; k < n; k++) { const a = (k / n) * 6.283 - 1.2; s.bit('', html, x, y, size, [{ ...pose(0, 0, 0, .2), opacity: 1 }, { ...pose(Math.cos(a) * far * .8, Math.sin(a) * far * .8, 20, 1), opacity: 1, offset: .6 }, { ...pose(Math.cos(a) * far, Math.sin(a) * far, 40, .7), opacity: 0 }], 900, { after }); }
    };
    s.hop = (high = 14, after = 0, ms = 420, side = 0) => s.to(body, [pose(0, 0, 0, 1), { ...pose(0, 0, 0, 1.07, .9), offset: .16 }, { ...pose(side / 2, -high, 0, .96, 1.05), offset: .52, easing: 'ease-in' }, { ...pose(side, 0, 0, 1.06, .92), offset: .86 }, pose(side, 0, 0, 1)], ms, { delay: after });
    // Drives out on one side and comes back from the other. dir -1 = to the left.
    s.drive = (dir, after = 0, ms = 2300, bump = 1) => {
      const far = s.wide() / 2 + Math.max(110, root.closest('.board').clientWidth / 2 / (parseFloat(root.style.fontSize) || 3) + 10);
      s.to(body, [pose(0), { ...pose(-dir * 4, 0, dir * -2), offset: .1, easing: 'ease-in' }, { ...pose(dir * far), offset: .5, easing: 'steps(1,end)' }, { ...pose(-dir * far), offset: .505, easing: 'ease-out' }, { ...pose(dir * 3, 0, dir * 1.5), offset: .92 }, pose(0)], ms, { delay: after });
      if (bump) s.shake(after, ms, .7);
    };
    s.shake = (after, ms, size = 1) => s.to(body, [{ translate: '0 0' }, { translate: `0 ${-size}em` }, { translate: '0 0' }], 130, { delay: after, iterations: Math.round(ms / 130), composite: 'add' });

    const clear = () => {
      for (const t of timers) clearTimeout(t);
      for (const a of running) a.cancel();
      for (const x of extra) x.remove();
      timers.clear(); running.clear(); extra.clear(); root.classList.remove('live');
    };
    return {
      play: () => {
        if (gone || performance.now() < busy) return 0;
        clear(); fit();
        const act = table[name];
        if (!act) return 0;
        if (still.matches) { const k = quiet[name] || (needs[name] ? '' : name); if (k) audio.sound(k, 0, 1); return 1200; }
        const cut = [...root.querySelectorAll('.cut img, .film img')];
        if (cut.length && cut.every((i) => i.complete && i.naturalWidth)) root.classList.add('live');      // parts not here yet: only the whole picture moves
        const ms = act(s, bites++) || 1500;
        busy = performance.now() + ms;
        s.at(ms + 60, () => { root.classList.remove('live'); });
        return ms;
      },
      stop: () => { gone = true; clear(); if (watch) watch.disconnect(); },
    };
  };

  const quiet = { 'k-ball': 'kick', 'k-eat': 'crunch', 'k-kiss': 'kiss', 'k-teeth': 'teeth', 'k-read': 'page', 'k-bubbles': 'pop', 'k-listen': 'bird' };
  const swing = (s, p, deg, ms, n, after = 0) => { const el = s.part(p); if (el) s.to(el, [{ rotate: '0deg' }, { rotate: `${deg}deg`, offset: .25 }, { rotate: '0deg', offset: .5 }, { rotate: `${-deg * .7}deg`, offset: .75 }, { rotate: '0deg' }], ms, { iterations: n, delay: after }); };
  const nod = (s, frames, ms, after = 0) => { const el = s.part('head'); if (el) s.to(el, frames, ms, { delay: after }); };
  const speak = (s, k, word, wide) => { s.sound(k); s.talk(k, 0, wide); s.cry(word, 0, Math.max(1300, s.long(k))); return s.long(k); };

  // Food: every press is a bite, and the third one finishes it. `inside` is the colour under the peel.
  const food = (inside) => (s, n) => {
    const bite = n % 3, at = [[96, 30, 15], [84, 62, 17]], cuts = at.slice(0, bite + 1);
    s.sound('crunch', 0, .92 + Math.random() * .16);
    s.cry(bite === 2 ? 'خلصت' : 'هم هم', 0, 1000);
    const url = s.root.querySelector('.full').src;
    if (bite < 2) {
      const hole = (grow) => cuts.flatMap(([x, y, r]) => [[x, y, r], [x - 6, y + 13, r * .8], [x - 7, y - 12, r * .75]]).map(([x, y, r]) => `radial-gradient(circle at ${x}% ${y}%,transparent ${r - grow}em,#000 ${r - grow + .5}em)`).join(',');
      const open = () => {
        s.root.classList.add('bitten');
        const old = s.body.querySelector('.flesh'); if (old) old.remove();
        const f = document.createElement('span');
        f.className = 'flesh'; f.style.cssText = `--in:${inside};--m:url("${url}"),${hole(2.6)}`; s.body.prepend(f);
        s.root.querySelector('.full').style.cssText = `--m:${hole(0)}`;
      };
      s.at(90, open);
    } else {
      s.to(s.body, [pose(0), { ...pose(0, 0, 8, 1.08), offset: .25 }, { ...pose(0, 0, -20, .05), offset: .5 }, { ...pose(0, 0, 0, .05), offset: .72 }, { ...pose(0, 0, 0, 1.12), offset: .9 }, pose(0)], 1500);
      s.at(850, () => { s.root.classList.remove('bitten'); const f = s.body.querySelector('.flesh'); if (f) f.remove(); s.root.querySelector('.full').style.cssText = ''; s.sound('pop'); });
      s.at(1000, () => s.burst(star, 50, 50, 0, 6, 55));
    }
    if (bite < 2) s.to(s.body, [pose(0), { ...pose(-3, 0, -5, .95, 1.03), offset: .3 }, { ...pose(2, 0, 3, 1.02), offset: .6 }, pose(0)], 420);
    for (let k = 0; k < 6; k++) s.bit('crumb', '', at[bite % 2][0] - 5, at[bite % 2][1], 3 + k % 3, [{ ...pose(0), opacity: 1 }, { ...pose((k - 2) * 5, -8 - k % 3 * 4, 90), opacity: 1, offset: .35 }, { ...pose((k - 2) * 8, 42, 260), opacity: 0 }], 800, { after: 60, css: `background:${inside}` });
    return bite < 2 ? 520 : 1900;
  };
  const siren = (s, k, lights, ms) => { for (const [x, y, c] of lights) s.bit('glow', '', x, y, 34, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 420, { css: `--c:${c}`, anim: { iterations: Math.round(ms / 420), delay: 0 }, after: c === '#ff2b2b' ? 0 : 210 }); s.sound(k); };
  const foam = (s, x, y, n, after = 0) => { for (let k = 0; k < n; k++) s.bit('bubble', '', x + (k * 37 % 22) - 11, y, 4 + k * 5 % 6, [{ ...pose(0, 0, 0, .2), opacity: 1 }, { ...pose((k % 3 - 1) * 7, -9 - k % 4 * 3, 0, 1), opacity: 1, offset: .6 }, { ...pose((k % 3 - 1) * 10, -20, 0, 1.3), opacity: 0 }], 1000, { after: after + k * 130 }); };
  const beside = (s, name, x, y, size, frames, ms, o) => s.bit('', `<img src="${src(`g-${name}`)}" alt="">`, x, y, size, frames, ms, o);

  // Food comes to the mouth (x, y) with one end first and gets shorter with every bite, while the mouth chews. `edge`: the end it is
  // eaten from; `long`: how long it is, and (ux, uy) the way it points away from the mouth.
  const munch = (s, name, x, y, size, after, { edge, long, turn, ux, uy, from: [fx, fy] }) => {
    const m = s.root.querySelector('.mouth'), at = (left, o) => {
      const d = long * (.5 - left) - 1.5, cut = left ? left * 100 : -20;
      return { ...pose(ux * d, uy * d, turn), clipPath: edge === 'left' ? `inset(-20% -20% -20% ${cut}%)` : `inset(-20% -20% ${cut}% -20%)`, opacity: 1, ...o };
    };
    beside(s, name, x, y, size, [{ ...at(0), ...pose(fx, fy, turn + 40), easing: 'ease-out' }, at(0, { offset: .3 }), at(.3, { offset: .32 }), at(.3, { offset: .48 }), at(.56, { offset: .5 }), at(.56, { offset: .66 }), at(.8, { offset: .68 }), at(.8, { offset: .84 }), at(1.1, { offset: .87 }), at(1.1)], 1450, { after, css: 'z-index:4' });
    for (const k of [.3, .48, .66, .84]) s.sound('crunch', after + 1450 * k, 1.1);
    if (m) s.to(m, [1, .5, 1, .5, 1, .5, 1, .5, 1].map((v) => ({ transform: `scale(1,${v})` })), 1040, { delay: after + 435, easing: 'linear' });
  };
  const table = {
    // Animals: the mouth follows the voice.
    cat: (s) => { const ms = speak(s, 'cat', 'مياو مياو', .55); swing(s, 'tail', 14, 900, Math.ceil(ms / 900)); nod(s, [{ rotate: '0deg' }, { rotate: '-7deg', offset: .25 }, { rotate: '6deg', offset: .7 }, { rotate: '0deg' }], ms); return ms; },
    dog: (s) => {
      const ms = speak(s, 'dog', 'هو هو', .4);
      swing(s, 'tail', 20, 260, Math.ceil(ms / 260));
      for (const t of s.beats('dog')) { s.hop(8, t * 1000, 300); nod(s, [{ rotate: '0deg' }, { rotate: '-8deg', offset: .4 }, { rotate: '0deg' }], 300, t * 1000); }
      return ms;
    },
    lion: (s) => {
      const ms = speak(s, 'lion', 'عااا', .45);
      swing(s, 'tail', 10, 700, Math.ceil(ms / 700));
      nod(s, [{ scale: 1, rotate: '0deg' }, { scale: 1.13, rotate: '-5deg', offset: .3 }, { scale: 1.13, rotate: '4deg', offset: .7 }, { scale: 1, rotate: '0deg' }], ms);
      s.rings(64, 46, 100, 4); s.shake(100, ms - 200, .8);
      return ms;
    },
    elephant: (s) => {
      const ms = speak(s, 'elephant', 'توووت', .4), long = Math.max(ms, 1900);
      nod(s, [{ rotate: '0deg' }, { rotate: '-9deg', offset: .25 }, { rotate: '-7deg', offset: .8 }, { rotate: '0deg' }], long);
      for (let k = 0; k < 16; k++) s.bit('', drop, 80, 8, 4 + k % 3, [{ ...pose(0, 0, 0, .5), opacity: 1 }, { ...pose((k % 7 - 3) * 6, -20 - k % 4 * 4), opacity: 1, offset: .45, easing: 'ease-in' }, { ...pose((k % 7 - 3) * 13, 50), opacity: 0 }], 1100, { after: 350 + k * 60 });
      return long;
    },
    monkey: (s) => {
      const ms = Math.max(speak(s, 'monkey', 'أوو أوو', .45), 2600);
      swing(s, 'tail', 16, 500, Math.ceil(ms / 500));
      s.hop(20, 0, 520); s.hop(26, 540, 560);
      nod(s, [{ rotate: '0deg' }, { rotate: '9deg', offset: .25 }, { rotate: '-9deg', offset: .75 }, { rotate: '0deg' }], 700); nod(s, [{ rotate: '0deg' }, { rotate: '9deg', offset: .25 }, { rotate: '-9deg', offset: .75 }, { rotate: '0deg' }], 700, 720);
      munch(s, 'banana', 57, 44, 24, 1050, { edge: 'left', long: 23, turn: 12, ux: .97, uy: -.2, from: [50, -40] });
      return ms;
    },
    rabbit: (s) => { for (let k = 0; k < 3; k++) { s.hop(24, k * 520, 500); s.sound('boing', k * 520, 1 + k * .12); } nod(s, [{ rotate: '0deg' }, { rotate: '-6deg', offset: .3 }, { rotate: '6deg', offset: .7 }, { rotate: '0deg' }], 520); s.cry('نط نط', 0, 1600);
      munch(s, 'carrot', 69, 56, 26, 1600, { edge: 'bottom', long: 26, turn: 75, ux: .97, uy: -.26, from: [70, 6] }); return 3250; },
    cow: (s) => { const ms = speak(s, 'cow', 'مووو', .5); swing(s, 'tail', 16, 700, Math.ceil(ms / 700)); nod(s, [{ rotate: '0deg' }, { rotate: '-8deg', offset: .3 }, { rotate: '-6deg', offset: .75 }, { rotate: '0deg' }], ms); return ms; },
    sheep: (s) => { const ms = speak(s, 'sheep', 'ماااء', .5); nod(s, [0, -5, 5, -5, 5, -4, 4, 0].map((r) => ({ rotate: `${r}deg` })), ms); s.to(s.body, [pose(0), { ...pose(0, 0, 0, 1.04, .96), offset: .5 }, pose(0)], ms); return ms; },
    duck: (s) => {
      const ms = Math.max(speak(s, 'duck', 'كاك كاك', .4), 1700);
      s.to(s.body, [pose(0), { ...pose(6, 0, 7), offset: .13 }, { ...pose(12, 0, -7), offset: .26 }, { ...pose(18, 0, 7), offset: .39 }, { ...pose(18, 0, -7), offset: .52 }, { ...pose(11, 0, 7), offset: .65 }, { ...pose(5, 0, -6), offset: .8 }, pose(0)], ms, { easing: 'linear' });
      return ms;
    },
    frog: (s) => {
      const ms = Math.max(speak(s, 'frog', 'كواك كواك', .25), 1700);
      s.to(s.body, [pose(0), { ...pose(0, 0, 0, 1.12, .8), offset: .14 }, { ...pose(0, -46, 0, .92, 1.12), offset: .3, easing: 'ease-in' }, { ...pose(0, 0, 0, 1.14, .82), offset: .46 }, { ...pose(0, 0, 0, 1.12, .8), offset: .54 }, { ...pose(0, -34, 0, .94, 1.1), offset: .7, easing: 'ease-in' }, { ...pose(0, 0, 0, 1.12, .84), offset: .86 }, pose(0)], ms);
      return ms;
    },
    turtle: (s) => {
      s.cry('بشويش بشويش', 0, 3000);
      s.to(s.body, [pose(0), { ...pose(9, 0, -2), offset: .15 }, { ...pose(16, 0, 1), offset: .3 }, { ...pose(24, 0, -2), offset: .45 }, { ...pose(24, 0, 0), offset: .55 }, { ...pose(14, 0, 1.5), offset: .7 }, { ...pose(6, 0, -1), offset: .85 }, pose(0)], 3300);
      for (let k = 0; k < 5; k++) s.sound('step', 150 + k * 620, .7);
      nod(s, [{ rotate: '0deg' }, { rotate: '7deg', offset: .25 }, { rotate: '-5deg', offset: .5 }, { rotate: '6deg', offset: .75 }, { rotate: '0deg' }], 3300);
      return 3300;
    },

    apple: food('#fff1bd'), banana: food('#fff6cf'), orange: food('#ffbe55'), strawberry: food('#ffb3ae'), watermelon: food('#ff9d95'), grapes: food('#dcb8f5'), carrot: food('#ffbd73'), bread: food('#fff0cf'),
    milk: (s) => {
      const f = s.root.querySelector('.full').src;
      s.bit('straw', '', 64, 22, 5, [pose(10, -70, 14), { ...pose(0, 0, 14), offset: .14 }, { ...pose(0, 0, 14), offset: .9 }, { ...pose(10, -70, 14) }], 2600, { high: 100, css: 'z-index:5' });
      s.bit('empty', '', 50, 50, s.wide(), [{ clipPath: 'inset(0 0 84% 0)' }, { clipPath: 'inset(0 0 84% 0)', offset: .18 }, { clipPath: 'inset(0 0 9% 0)', offset: .72 }, { clipPath: 'inset(0 0 9% 0)', offset: .84 }, { clipPath: 'inset(0 0 84% 0)' }], 2900, { high: 100, css: `--m:url("${f}")` });
      for (let k = 0; k < 4; k++) s.sound('gulp', 500 + k * 420, 1 + k * .05); s.cry('هم هم', 300, 1800);
      s.to(s.body, [pose(0), { ...pose(0, 0, -2, 1.02, .98), offset: .5 }, pose(0)], 420, { delay: 450, iterations: 4 });
      return 2900;
    },

    // My things: each one does its job.
    cup: (s) => {
      const water = (h) => { const a = (h - 10) / 81, l = 11 + 12 * a, r = 89 - 11 * a, m = (l + r) / 2, w = (r - l) / 2, ry = 2 + 4 * (1 - a), pt = []; for (let k = 0; k <= 12; k++) { const b = Math.PI * (1 + k / 12); pt.push(`${m + w * Math.cos(b)}% ${h + ry * Math.sin(b)}%`); } for (let k = 0; k <= 12; k++) { const b = Math.PI * k / 12; pt.push(`${50.5 + 27.5 * Math.cos(b)}% ${90 + 4 * Math.sin(b)}%`); } return `polygon(${pt.join(',')})`; };
      s.bit('stream', '', 50, 20, 7, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)', offset: .12 }, { clipPath: 'inset(0 0 0 0)', offset: .85 }, { clipPath: 'inset(100% 0 0 0)' }], 1700, { high: 140 });
      s.bit('water', '', 50, 50, s.wide(), [{ clipPath: water(91) }, { clipPath: water(91), offset: .08 }, { clipPath: water(24), offset: .55 }, { clipPath: water(24), offset: .72 }, { clipPath: water(91), opacity: 1, offset: .95 }, { clipPath: water(91), opacity: 0 }], 3300, { high: 100 });
      s.sound('pour'); s.cry('ميّه', 0, 1500); s.sound('gulp', 2250); s.sound('gulp', 2680, 1.08); s.to(s.body, [pose(0), { ...pose(0, -4, -9), offset: .3 }, { ...pose(0, -4, -9), offset: .8 }, pose(0)], 1100, { delay: 2150 });
      return 3300;
    },
    spoon: (s) => { // up and over into the cup, stirs, and back; the front wall of the cup is in front of the spoon
      const come = [{ ...pose(0, 60), opacity: 0 }, { ...pose(0, 0), opacity: 1, offset: .14 }, { ...pose(0, 0), opacity: 1, offset: .88 }, { ...pose(0, 60), opacity: 0 }], cup = `<img src="${src('g-cup')}" alt="">`, wall = [];
      for (let k = 0; k <= 12; k++) { const b = Math.PI * k / 12; wall.push(`${50 + 46 * Math.cos(b)}% ${9.5 + 7 * Math.sin(b)}%`); }
      s.bit('', cup, 34, 72, 62, come, 2900, { on: s.root, css: 'z-index:-1' });
      s.bit('', cup, 34, 72, 62, [{ opacity: 0 }, { opacity: 0, offset: .2 }, { opacity: .7, offset: .22 }, { opacity: .7, offset: .81 }, { opacity: 0, offset: .83 }, { opacity: 0 }], 2900, { on: s.root, css: `z-index:5;clip-path:polygon(0 9.5%,0 100%,100% 100%,100% 9.5%,${wall.join(',')})` });
      const stir = []; for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 6; stir.push({ ...pose(-6, -3 + 1.6 * Math.cos(a), 157 + 7 * Math.sin(a), .8), offset: .3 + .44 * k / 24, easing: 'linear' }); }
      s.to(s.body, [pose(0), { ...pose(-6, -54, 157, .8), offset: .19 }, ...stir, { ...pose(-6, -54, 157, .8), offset: .84 }, pose(0)], 2900, { each: 'ease-in-out' });
      s.sound('spoon', 850); s.sound('spoon', 1500, 1.05); s.cry('تن تن', 850, 1500);
      return 2900;
    },
    shoe: (s) => { for (let k = 0; k < 4; k++) { s.sound('step', 40 + k * 430, k % 2 ? 1.1 : 1); s.puff(88, 92, 60 + k * 430, .2); } s.to(s.body, [pose(0), { ...pose(-4, -13, 13), offset: .5 }, { ...pose(-2, 0, 0), offset: .92 }, pose(0)], 430, { iterations: 4 }); s.cry('تك تك', 0, 1700); return 1800; },
    bag: (s) => {
      s.sound('zip'); s.cry('زييب', 0, 1100);
      s.to(s.body, [pose(0), { ...pose(0, 0, -4, 1.03, .97), offset: .3 }, { ...pose(0, 0, 4, 1.03, .97), offset: .6 }, pose(0)], 420, { iterations: 2 });
      ['apple', 'spoon', 'teddy', 'key'].forEach((i, k) => { beside(s, i, 52, 28, 34, [{ ...pose(0, 12, 0, .3), opacity: 0 }, { ...pose(0, 0, 0, .7), opacity: 1, offset: .12 }, { ...pose((k - 1.5) * 34, -40 + (k % 3 ? -8 : 6), (k - 1.5) * 16), opacity: 1, offset: .42, easing: 'ease-in-out' }, { ...pose((k - 1.5) * 34, -36, (k - 1.5) * 10), opacity: 1, offset: .68 }, { ...pose(0, 8, 0, .4), opacity: 1, offset: .95 }, { ...pose(0, 12, 0, .3), opacity: 0 }], 2300, { after: 500 + k * 90, first: 1 }); s.sound('pop', 620 + k * 90, 1 + k * .12); });
      return 3100;
    },
    toothbrush: (s) => {
      s.bit('', smile, 50, 66, 110, [{ ...pose(0, 0, 0, .3), opacity: 0 }, { ...pose(0), opacity: 1, offset: .1 }, { ...pose(0), opacity: 1, offset: .9 }, { ...pose(0, 0, 0, .5), opacity: 0 }], 3000, { on: s.root, high: 60, css: 'z-index:-1' });
      s.to(s.body, [pose(0), { ...pose(-10, 22, 28), offset: .1 }, ...[.2, .3, .4, .5, .6, .7].map((o, k) => ({ ...pose(k % 2 ? 4 : -32, 24, 28), offset: o })), { ...pose(-10, 22, 28), offset: .8 }, pose(0)], 3000);
      s.sound('teeth', 300); s.cry('شك شك شك', 200, 2000); foam(s, 60, 28, 9, 500); s.at(2500, () => s.burst(star, 50, 55, 0, 5, 45, 11));
      return 3400;
    },
    soap: (s) => { s.sound('soap'); s.cry('رغاوي', 0, 1900); s.to(s.body, [pose(0), { ...pose(-14, 0, -7), offset: .25 }, { ...pose(0, 3, 0), offset: .5 }, { ...pose(14, 0, 7), offset: .75 }, pose(0)], 520, { iterations: 4 }); for (let k = 0; k < 16; k++) s.bit('bubble', '', 12 + k * 29 % 80, 62, 7 + k * 5 % 12, [{ ...pose(0, 0, 0, .1), opacity: 1 }, { ...pose((k % 5 - 2) * 9, -50, 0, 1), opacity: 1, offset: .7 }, { ...pose((k % 5 - 2) * 12, -72, 0, 1.3), opacity: 0 }], 1500, { after: k * 75 }); s.sound('pop', 1700); return 2500; },
    teddy: (s) => { s.sound('squeak'); s.cry('حضن', 0, 1500); s.to(s.body, [pose(0), { ...pose(0, 0, 0, .8, 1.1), offset: .18 }, { ...pose(0, 0, 0, 1.12, .93), offset: .4 }, { ...pose(0, 0, 0, .96, 1.03), offset: .62 }, pose(0)], 900); nod(s, [{ rotate: '0deg' }, { rotate: '9deg', offset: .3 }, { rotate: '-9deg', offset: .7 }, { rotate: '0deg' }], 900, 500); s.at(250, () => s.burst(hearts, 50, 45, 0, 7, 62, 13)); return 1700; },
    umbrella: (s) => {
      s.sound('rain'); s.cry('طش طش', 100, 1900);
      s.to(s.body, [pose(0), { ...pose(0, 10, 0, .28, 1.02), offset: .1 }, { ...pose(0, -3, 0, 1.12, .96), offset: .22 }, { ...pose(0, 0, 4), offset: .45 }, { ...pose(0, 0, -4), offset: .7 }, pose(0)], 2800);
      for (let k = 0; k < 30; k++) { const x = k * 41 % 150 - 25, over = x > 4 && x < 96, y = over ? 4 + Math.abs(x - 50) ** 2 / 65 : 104; s.bit('', drop, x, y, 4, [{ ...pose(0, -80), opacity: 0 }, { ...pose(0, -64), opacity: 1, offset: .15 }, { ...pose(0, 0), opacity: 1, offset: .8 }, { ...pose(over ? (x < 50 ? -5 : 5) : 0, -5, 0, .5), opacity: 0 }], 620, { on: s.root, after: 350 + k * 72 }); }
      return 3000;
    },
    key: (s) => {
      const o = { on: s.root, high: 78, css: 'z-index:-1' }, come = [{ ...pose(-20, 0), opacity: 0 }, { ...pose(0), opacity: 1, offset: .12 }];
      s.bit('', lock('bow'), -8, 96, 60, [...come, { ...pose(0), opacity: 1, offset: .56 }, { ...pose(0, -14, 0), opacity: 1, offset: .64 }, { ...pose(0, -14, 0), opacity: 1, offset: .9 }, { ...pose(-20, -14), opacity: 0 }], 2600, o);
      s.bit('', lock('box'), -8, 96, 60, [...come, { ...pose(0), opacity: 1, offset: .9 }, { ...pose(-20, 0), opacity: 0 }], 2600, o);
      // The tip goes to the hole, slides in (what is inside is cut off), turns round its own length, comes out.
      const key = (away, deep, wide, offset) => {
        const ux = -.66, uy = .75, w = 88, cut = (n, f) => `${((44 - 41.5 - ux * deep + uy * n - ux * f) / w * 100).toFixed(1)}% ${(97.6 - uy * deep - ux * n - uy * f).toFixed(1)}%`;
        return { transform: `translate(${-9.5 + ux * (deep - away)}em,${11 + uy * (deep - away)}em) rotate(41deg) scale(${wide},1) rotate(-41deg)`, clipPath: `polygon(${cut(-150, deep ? 0 : -60)},${cut(150, deep ? 0 : -60)},${cut(150, 250)},${cut(-150, 250)})`, offset };
      }, home = { transform: 'translate(0em,0em) rotate(41deg) scale(1,1) rotate(-41deg)', clipPath: key(0, 0, 1, 0).clipPath };
      s.to(s.body, [{ ...home }, key(26, 0, 1, .16), key(0, .01, 1, .27), key(0, 24, 1, .38), key(0, 24, 1, .42), key(0, 24, .3, .5), key(0, 24, .3, .7), key(0, 24, 1, .77), key(0, .01, 1, .86), { ...home }], 2600, { each: 'ease-in-out' });
      s.sound('key', 700); s.cry('تك', 1200, 1100); s.at(1400, () => s.burst(star, 0, 80, 0, 6, 45, 11));
      return 2700;
    },

    // Vehicles: first the horn, then they go for a ride and come back.
    car: (s) => { s.sound('car'); s.cry('بيب بيب', 0, 1300); for (const t of s.beats('car', [.1, .4])) { s.hop(6, t * 1000, 240); s.bit('glow', '', 49, 57, 30, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 260, { after: t * 1000, css: '--c:#fff3a0' }); s.bit('glow', '', 88, 53, 30, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }], 260, { after: t * 1000, css: '--c:#fff3a0' }); } s.drive(1, 900, 2200); for (let k = 0; k < 5; k++) s.puff(4, 88, 950 + k * 110, .4); return 3200; },
    bus: (s) => { s.sound('bus'); s.cry('بيب بيب', 0, 1400); for (const t of s.beats('bus', [.1, .5])) s.hop(5, t * 1000, 280); s.drive(-1, 1200, 2500); for (let k = 0; k < 5; k++) s.puff(97, 90, 1250 + k * 120, .4); return 3800; },
    train: (s) => {
      const ms = s.long('train');
      s.sound('train'); s.cry('توت توت', 0, Math.max(1500, ms));
      for (const t of s.beats('train', [0, .6])) { s.hop(5, t * 1000, 330); for (let k = 0; k < 3; k++) s.puff(34, 0, t * 1000 + k * 90, 1.2); }
      for (let k = 0; k < 13; k++) s.sound('chug', ms + k * 225, .95 + k % 2 * .14); s.drive(-1, ms, 3000); for (let k = 0; k < 14; k++) s.puff(34, 0, ms + k * 200);
      return ms + 3050;
    },
    fire: (s) => {
      const ms = Math.max(s.long('fire'), 3200);
      siren(s, 'fire', [[22, 24, '#ff2b2b'], [38, 23, '#ffb02b']], ms); s.cry('وي وو وي وو', 0, 2600);
      s.to(s.part('ladder') || s.body, [{ rotate: '0deg' }, { rotate: '17deg', offset: .22 }, { rotate: '17deg', offset: .85 }, { rotate: '0deg' }], ms);
      s.bit('', `<img src="${src('x-rocket-flame')}" alt="">`, -4, 88, 62, [{ ...pose(0, 0, 0, .2), opacity: 0 }, { ...pose(0, 0, 0, 1), opacity: 1, offset: .12 }, { ...pose(0, 0, 0, 1.12), opacity: 1, offset: .3 }, { ...pose(0, 0, 0, .9), opacity: 1, offset: .5 }, { ...pose(0, 0, 0, .15), opacity: 1, offset: .82 }, { ...pose(0, 0, 0, 0), opacity: 0 }], ms, { high: 68, css: 'z-index:5;transform-origin:22% 82%;rotate:0deg;margin-left:-12em;margin-top:-56em', on: s.root });
      for (let k = 0; k < 22; k++) s.bit('', drop, 24, -14, 5, [{ ...pose(0, 0, 60, .7), opacity: 1 }, { ...pose(-18, -8, 40), opacity: 1, offset: .35, easing: 'ease-in' }, { ...pose(-32 + k % 4 * 2, 94), opacity: .2 }], 750, { after: ms * .26 + k * ms * .024 });
      return ms;
    },
    ambulance: (s) => { const ms = s.long('ambulance'); siren(s, 'ambulance', [[36, 6, '#ff2b2b'], [62, 6, '#2b7bff']], ms); s.cry('وي وو وي وو', 0, Math.min(ms, 2600)); s.drive(-1, 700, Math.max(ms - 700, 2400)); return Math.max(ms, 3150); },
    plane: (s) => {
      const p = s.part('prop'), ms = Math.max(s.long('plane'), 3300);
      s.sound('plane'); s.cry('ووووو', 0, 1600);
      if (p) s.to(p, [{ rotate: '0deg' }, { rotate: `${360 * Math.round(ms / 170)}deg` }], ms, { easing: 'ease-in-out' });
      const far = s.wide() / 2 + 130;
      s.shake(0, 700, .6);
      s.to(s.body, [pose(0), { ...pose(0), offset: .16, easing: 'ease-in' }, { ...pose(-far, -75, 12), offset: .5, easing: 'steps(1,end)' }, { ...pose(far, -75, -10), offset: .505, easing: 'ease-out' }, { ...pose(5, -6, -5), offset: .9 }, pose(0)], ms);
      return ms;
    },
    tractor: (s) => { const ms = Math.min(s.long('tractor'), 3400); s.sound('tractor'); s.cry('تك تك تك', 0, 2200); s.shake(0, ms, 1.1); for (let k = 0; k < 9; k++) s.puff(24, 7, k * ms / 10); s.to(s.body, [pose(0), { ...pose(-22, 0, 1.5), offset: .4 }, { ...pose(-22, 0, 0), offset: .55 }, pose(0)], ms); return ms; },
    bicycle: (s) => {
      const hubs = [[20.6, 71], [79.3, 71]], ms = 3500, r = s.wide() * .296;
      if (s.root.classList.contains('live')) for (const [x, y] of hubs) s.bit('wheel', spokes, x, y, r, [{ rotate: '0deg' }, { rotate: '0deg', offset: .2 }, { rotate: '1800deg', offset: .97 }, { rotate: '1800deg' }], ms, { on: s.root.querySelector('.cut'), first: 1, anim: { easing: 'linear' } });
      s.sound('bicycle'); s.cry('ترن ترن', 0, 1600); s.rings(60, 6, 0, 3); s.drive(1, 700, 2700, 0);
      return ms;
    },
    motorcycle: (s) => { // starts with two twists of the grip, lifts the front wheel and rides off
      const ms = Math.max(3300, s.long('motorcycle'));
      s.sound('motorcycle'); s.cry('فروووم فروووم', 0, 1900); s.film(ms - 350, 150); s.shake(0, 1000, .5);
      s.body.style.transformOrigin = '20% 78%';
      for (const t of [120, 560]) s.to(s.body, [{ rotate: '0deg' }, { rotate: '-4deg', offset: .4 }, { rotate: '0deg' }], 380, { delay: t });
      s.to(s.body, [{ rotate: '0deg' }, { rotate: '-13deg', offset: .3 }, { rotate: '-9deg', offset: .6 }, { rotate: '0deg' }], 900, { delay: 980 });
      s.drive(1, 1000, ms - 1000, 0); for (let k = 0; k < 9; k++) s.puff(8, 82, 100 + k * 140, .4);
      return ms;
    },
    helicopter: (s) => {
      const ms = Math.max(3600, s.long('helicopter')), far = s.wide() / 2 + 130;
      s.sound('helicopter'); s.cry('تك تك تك تك', 0, 1800); s.film(ms); s.shake(0, 700, .4);
      s.to(s.body, [pose(0), { ...pose(0), offset: .12 }, { ...pose(0, -16, -3), offset: .26 }, { ...pose(4, -14, 7), offset: .32, easing: 'ease-in' }, { ...pose(far, -34, 11), offset: .56, easing: 'steps(1,end)' }, { ...pose(-far, -30, 9), offset: .565, easing: 'ease-out' }, { ...pose(0, -14, -4), offset: .86 }, pose(0)], ms, { each: 'ease-in-out' });
      return ms;
    },
    boat: (s) => {
      s.sound('boat'); s.cry('توووت', 0, 1700); s.rings(53, 5, 0, 3);
      const wave = (c) => `<svg viewBox="0 0 240 40" preserveAspectRatio="none"><path d="M0 14q15-14 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0V40H0z" fill="${c}"/></svg>`;
      for (const [c, y, d, z] of [['#8fd3f5', 92, 30, -1], ['#4db8f0', 99, -30, 5]]) s.bit('', wave(c), 50, y, 260, [{ ...pose(-d, 14), opacity: 0 }, { ...pose(-d * .6), opacity: 1, offset: .14 }, { ...pose(d * .6), opacity: 1, offset: .86 }, { ...pose(d, 14), opacity: 0 }], 3300, { high: 26, on: s.root, css: `z-index:${z}` });
      s.to(s.body, [pose(0), { ...pose(-8, -2, -8), offset: .18 }, { ...pose(4, 2, 8), offset: .4 }, { ...pose(14, -2, -8), offset: .62 }, { ...pose(6, 1, 6), offset: .82 }, pose(0)], 3300);
      return 3300;
    },
    rocket: (s) => {
      const f = s.part('flame'), ms = 3500;
      s.sound('rocket', 250); s.cry('فوووش', 250, 1500);
      if (f) s.to(f, [{ scale: 1 }, { scale: 1.35 }, { scale: 1.05 }], 160, { iterations: Math.round(ms / 160) });
      for (let k = 0; k < 8; k++) s.puff(14, 88, k * 90, .3, 'z-index:-1');
      s.to(s.body, [pose(0), { ...pose(-3, 3), offset: .08 }, { ...pose(-2, 2.5), offset: .11 }, { ...pose(-4, 4), offset: .14 }, { ...pose(-2, 2.5), offset: .17 }, { ...pose(-5, 5), offset: .22, easing: 'ease-in' }, { ...pose(150, -160), offset: .52, easing: 'steps(1,end)' }, { ...pose(-150, 160), offset: .525, easing: 'ease-out' }, { ...pose(5, -5), offset: .92 }, pose(0)], ms);
      s.at(1600, () => s.burst(star, 50, 50, 0, 9, 60, 10));
      return ms;
    },

    // Moves: the children really do it.
    'k-ball': (s) => {
      const ball = s.part('ball'), out = Math.max(150, s.root.closest('.board').clientWidth / (parseFloat(s.root.style.fontSize) || 3) * .5 + 40), ms = s.film(), down = [-6, 31.5];
      // The ball drops to the ground, he swings the leg and kicks it away; it rolls back and he taps it up again.
      s.to(ball, [pose(0), { ...pose(...down, 40), offset: .1, easing: 'ease-out' }, { ...pose(-6, 27, 44), offset: .13, easing: 'ease-in' }, { ...pose(...down, 48), offset: .16 }, { ...pose(...down, 48), offset: .23, easing: 'cubic-bezier(.1,.5,.6,1)' }, { ...pose(out * .55, -46, 700), offset: .39, easing: 'ease-in' }, { ...pose(out, 31, 1200), offset: .53, easing: 'steps(1,end)' },
        { ...pose(out, 31.5, 1200), offset: .55, easing: 'ease-out' }, { ...pose(...down, 768), offset: .775, easing: 'ease-out' }, { ...pose(-1, -14, 740), offset: .88, easing: 'ease-in' }, pose(0, 0, 720)], ms, { each: 'ease-in' });
      s.sound('kick', 670); s.cry('شوووت', 600, 1300); s.burst(star, 84, 90, 680, 5, 26, 8);
      return ms;
    },
    'k-eat': (s) => {
      const ms = s.film();
      [150, 2200].forEach((t, k) => { s.sound('crunch', t, 1 + k * .08); for (let j = 0; j < 5; j++) s.bit('crumb', '', 62, 27, 1.2 + j % 2 * .5, [{ ...pose(0), opacity: 1 }, { ...pose((j - 2) * 2 + j % 2, -3 - j % 3, 90), opacity: 1, offset: .3 }, { ...pose((j - 2) * 4, 24 + j * 2, 200), opacity: 0 }], 700, { after: t + 20 + j * 25, css: 'background:#fff1bd;z-index:4' }); });
      s.cry('هم هم', 500, 1500); s.cry('هم هم', 2560, 1400);
      return ms;
    },
    'k-teeth': (s) => {
      const ms = s.film();
      s.sound('teeth'); s.cry('شك شك شك', 0, 2100);
      for (let k = 0; k < 8; k++) s.bit('bubble', '', 50 + k * 7 % 14, 25, 1.6 + k % 3 * .7, [{ ...pose(0, 0, 0, .2), opacity: 1 }, { ...pose((k % 5 - 2) * 2, -2 - k % 3 * 2, 0, 1), opacity: 1, offset: .5 }, { ...pose((k % 5 - 2) * 4, -8 - k % 3 * 2, 0, 1.2), opacity: 0 }], 1000, { after: 450 + k * 190, css: 'z-index:4' });
      s.at(2600, () => { s.sound('pop', 0, 1.5); s.bit('', star, 55, 24, 5, [{ ...pose(0, 0, 0, 0), opacity: 1 }, { ...pose(0, 0, 60, 1.2), opacity: 1, offset: .4 }, { ...pose(0, 0, 120, 0), opacity: 1 }], 700, { css: 'z-index:5' }); });
      return ms;
    },
    'k-bubbles': (s) => {
      const ms = s.film();
      // The bubbles of the picture fly away, then two breaths make new ones, which grow at the ring.
      for (const [x, y, r, k] of [[92.6, 15.5, 8, 0], [80.3, 20.8, 4.6, 1], [91, 24.4, 3.3, 2], [70, 22.4, 5, 3]]) s.bit('bubble', '', x, y, r, [{ ...pose(0), opacity: 1 }, { ...pose(8 + k * 3, -9 - k * 2, 0, 1), opacity: 1, offset: .85 }, { ...pose(9 + k * 3, -10 - k * 2, 0, 1.4), opacity: 0 }], 700 + k * 170, { css: 'z-index:4' });
      s.sound('blow', 420); s.sound('blow', 2010, 1.06); s.cry('فوووو', 420, 1200); s.cry('فوووو', 2010, 1100);
      [560, 760, 960, 1160, 1340, 2150, 2330, 2510, 2690].forEach((t, k) => {
        const far = 26 + k * 17 % 46, up = -26 + k * 23 % 40;
        s.bit('bubble', '', 60, 23.7, 5.5 + k * 7 % 7, [{ ...pose(0, 0, 0, .1), opacity: 1 }, { ...pose(4, 0, 0, .8), offset: .16, easing: 'ease-out' }, { ...pose(far, up, 0, 1), opacity: 1, offset: .93 }, { ...pose(far, up, 0, 1.5), opacity: 0 }], 1450, { after: t, css: 'z-index:4', on: s.root });
        if (k % 2 === 0) s.sound('pop', t + 1350, 1 + k * .05);
      });
      for (const [x, y, r, k] of [[92.6, 15.5, 8, 3], [80.3, 20.8, 4.6, 1], [91, 24.4, 3.3, 2], [70, 22.4, 5, 0]]) s.bit('bubble', '', x, y, r, [{ ...pose(60 - x, 23.7 - y, 0, .1), opacity: 1 }, { ...pose(0), opacity: 1 }], 500, { after: 3500 + k * 60, css: 'z-index:4', anim: { easing: 'ease-out' } });
      return Math.max(ms, 4180);
    },
    'k-hug': (s) => {
      const ms = s.film();
      s.sound('squeak', 200); s.cry('حضن كبير', 100, 1900);
      for (let k = 0; k < 7; k++) { const left = k % 2; s.bit('', hearts, left ? 8 : 94, 24 + k * 5 % 14, 6 + k % 3 * 2, [{ ...pose(0, 0, 0, .2), opacity: 0 }, { ...pose((left ? -1 : 1) * (3 + k), -12, 0, 1), opacity: 1, offset: .35 }, { ...pose((left ? -1 : 1) * (5 + k * 2), -32, 0, 1.1), opacity: 0 }], 1500, { after: 400 + k * 170, on: s.root }); }
      return ms;
    },
    'k-listen': (s) => {
      const ms = s.film();
      s.sound('bird', 500); s.cry('صو صو', 500, 1800);
      s.bit('', ['feet', 'body', 'head'].map((p) => `<img src="${src(`a-bird-${p}`)}" alt="">`).join(''), 140, 12, 26, [{ ...pose(60, -30, 10), opacity: 1 }, { ...pose(0, 0, 0), opacity: 1, offset: .16 }, { ...pose(0, -3, -5), opacity: 1, offset: .32 }, { ...pose(0, 0, 5), opacity: 1, offset: .48 }, { ...pose(0, -3, -5), opacity: 1, offset: .64 }, { ...pose(0, 0, 0), opacity: 1, offset: .8 }, { ...pose(60, -30, 10), opacity: 1 }], ms, { high: 39, on: s.root, css: 'z-index:3', anim: { easing: 'ease-in-out' } });
      for (let k = 0; k < 5; k++) s.bit('', note, 122, 10, 8, [{ ...pose(0, 0, 0, .3), opacity: 0 }, { ...pose(-8, -5 + k % 2 * 6, -12, 1), opacity: 1, offset: .4 }, { ...pose(-22, 4, 10, .5), opacity: 0 }], 900, { after: 600 + k * 330, on: s.root, css: 'z-index:4' });
      return ms;
    },
    'k-read': (s) => {
      const ms = s.film();
      s.cry('كان يا ما كان', 0, 2600); s.sound('page', 380); s.sound('page', 1780, 1.06);
      // What the story is about rises beside her, never over her face.
      ['cat', 'rocket', 'lion', 'boat'].forEach((i, k) => { const d = k % 2 ? 1 : -1; beside(s, i, 53 + d * 50, 44, 22, [{ ...pose(-d * 10, 10, 0, .15), opacity: 0 }, { ...pose(d * 5, -2, d * 6, .8), opacity: 1, offset: .3 }, { ...pose(d * 12, -22, d * -5, 1), opacity: 1, offset: .75 }, { ...pose(d * 14, -34, 0, .9), opacity: 0 }], 1700, { after: 550 + k * 330 + (k > 1 ? 350 : 0), on: s.root, css: 'z-index:4' }); s.sound('pop', 650 + k * 330 + (k > 1 ? 350 : 0), 1 + k * .1); });
      return ms;
    },
    'k-kiss': (s) => {
      const ms = s.film();
      s.sound('kiss', 520); s.cry('مواه', 480, 1500);
      s.bit('', hearts, 36, 28, 9, [{ ...pose(0, 0, 0, .1), opacity: 0 }, { ...pose(-8, -1, -10, 1), opacity: 1, offset: .2 }, { ...pose(-30, -7, 8, 2), opacity: 1, offset: .7 }, { ...pose(-40, -12, -4, 2.6), opacity: 0 }], 1500, { after: 760, on: s.root, css: 'z-index:6' });
      for (let k = 0; k < 6; k++) s.bit('', hearts, 26, 29, 5, [{ ...pose(0, 0, 0, .2), opacity: 0 }, { ...pose(-12 - k * 4, -10 + k * 5, 0, 1), opacity: 1, offset: .5 }, { ...pose(-22 - k * 5, -20 + k * 6, 0, .8), opacity: 0 }], 1200, { after: 900 + k * 90, on: s.root });
      return ms;
    },
  };
  // Sounds each picture needs, to load them before the press.
  const needs = { monkey: ['monkey', 'crunch'], rabbit: ['boing', 'crunch'], turtle: ['step'], milk: ['gulp'], cup: ['pour', 'gulp'], spoon: ['spoon'], shoe: ['step'], bag: ['zip', 'pop'], toothbrush: ['teeth'], soap: ['soap', 'pop'], teddy: ['squeak'], umbrella: ['rain'], key: ['key'], train: ['train', 'chug'],
    'k-ball': ['kick'], 'k-eat': ['crunch'], 'k-teeth': ['teeth'], 'k-bubbles': ['blow', 'pop'], 'k-hug': ['squeak'], 'k-listen': ['bird'], 'k-read': ['page', 'pop'], 'k-kiss': ['kiss'] };
  for (const f of ['apple', 'banana', 'orange', 'strawberry', 'watermelon', 'grapes', 'carrot', 'bread']) needs[f] = ['crunch', 'pop'];
  for (const k in needs) if (needs[k].length) quiet[k] = quiet[k] || needs[k][0];
  const ready = (name) => { const p = parts[name]; if (films[name]) new Image().src = src(`f-${name}`); if (p) for (const f of [...(films[name] ? [] : ['base']), ...p.parts.map((x) => x[0])]) new Image().src = src(`x-${name}-${f}`); };
  window.acts = { mount, ready, needs: (name) => needs[name] || [name] };
}
