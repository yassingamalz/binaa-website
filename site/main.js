{
  const $ = (s) => document.querySelector(s);

  // Menu on phones.
  const burger = $('#burger'), menu = $('#menu');
  const toggle = (open) => { burger.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
  burger.addEventListener('click', () => toggle(!menu.classList.contains('open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); burger.focus(); } });
  document.addEventListener('click', (e) => { if (!e.target.closest('.top')) toggle(false); });

  // While a picture loads the building blocks show in its place; then it comes in softly.
  // On weak connections a picture can fail: try it again, at most three times.
  const wait = (root) => {
    for (const img of root.querySelectorAll('img')) if ((!img.complete || !img.naturalWidth) && !img.closest('.cut, .bit')) img.classList.add('wait');
  };
  const retry = (img) => {
    const n = +(img.dataset.try || 0) + 1;
    if (n > 3) { img.classList.remove('wait'); return; }
    img.dataset.try = n;
    setTimeout(() => {
      const url = img.getAttribute('src').split('?')[0];
      img.removeAttribute('srcset'); img.loading = 'eager'; img.src = `${url}?r=${n}`;
    }, n * 1200);
  };
  document.addEventListener('load', (e) => {
    if (e.target.tagName !== 'IMG' || !e.target.classList.contains('wait')) return;
    e.target.classList.replace('wait', 'came');
  }, true);
  document.addEventListener('animationend', (e) => { if (e.animationName === 'come') e.target.classList.remove('came'); });
  document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') retry(e.target); }, true);
  for (const img of document.images) if (img.complete && !img.naturalWidth && img.loading !== 'lazy') retry(img);
  wait(document);
  new MutationObserver((list) => {
    for (const m of list) for (const node of m.addedNodes) if (node.nodeType === 1) wait(node);
  }).observe($('#main'), { childList: true, subtree: true });

  const services = [
    ['speech', 'تخاطب ولغة', 'علاج مشاكل النطق وتأخر الكلام.'],
    ['skills', 'تنمية مهارات', 'مهارات معرفية ونمائية.'],
    ['behavior', 'تعديل سلوك', 'خطوات عملية للبيت والجلسة.'],
    ['learning', 'صعوبات التعلم', 'تدخّل يناسب طريقة تعلّم طفلك.'],
    ['iq', 'اختبارات ذكاء', 'قياس على إيد متخصصين.'],
    ['psych', 'تقييمات نفسية', 'نفهم طفلك قبل ما نبدأ.'],
    ['lang', 'تقييم اللغة والنمو', 'نعرف طفلك واقف فين.'],
    ['group', 'جلسات فردية وجماعية', 'حسب احتياج كل طفل.'],
  ];
  if ($('#petals')) $('#petals').innerHTML = services.map(([i, t, d]) =>
    `<a href="services.html#${i}"><img src="assets/img/s-${i}.webp" srcset="assets/img/s-${i}-480.webp 480w, assets/img/s-${i}.webp 760w" sizes="(max-width:960px) 45vw, 300px" width="760" height="570" alt="" loading="lazy"><div><h3>${t}</h3><p>${d}</p></div></a>`).join('');

  const skills = [
    ['speech', 'الكلام', '#7b0192'], ['focus', 'التركيز', '#c40a7d'], ['thinking', 'التفكير', '#b85600'],
    ['emotions', 'المشاعر', '#9a1fb5'], ['motor', 'الحركة', '#d01274'], ['sounds', 'الأصوات', '#5b0670'],
    ['shapes_colors', 'الأشكال والألوان', '#b85600'], ['learning', 'التعلّم', '#7b0192'], ['independence', 'الاستقلالية', '#c40a7d'],
  ];
  const widths = [96, 90, 94, 84, 88, 78, 86, 74, 70], shift = [0, 7, -6, 5, -8, 6, -3, 8, 0];
  const words = ['يلا نبدأ', 'برافو', 'كمان واحد', 'شاطر', 'البرج بيعلى', 'الله عليك'];
  if ($('#tower')) {
    const tower = $('#tower'), kid = $('#kid'), cheer = $('#cheer'), box = $('#skills');
    let n = 0;
    box.innerHTML = skills.map(([i, t], k) =>
      `<button type="button" data-k="${k}"><img src="assets/img/w-${i}.webp" alt="">${t}</button>`).join('');
    const add = (k, animate) => {
      const d = document.createElement('div');
      d.textContent = skills[k][1];
      d.style.cssText = `--w:${widths[n]}%;--x:${shift[n]}px;background:${skills[k][2]}`;
      if (animate) d.className = 'new';
      tower.append(d);
      box.children[k].disabled = true;
      n++;
      const done = n === skills.length;
      cheer.textContent = done ? 'بنيناه مع بعض' : words[n % words.length];
      kid.src = `assets/img/boy-${done ? 'cheer' : 'point'}.webp`;
    };
    const start = () => {
      tower.replaceChildren(); n = 0;
      for (const b of box.children) b.disabled = false;
      add(0); add(1); add(2); cheer.textContent = 'كمّلوا البرج';
    };
    box.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !b.disabled) add(+b.dataset.k, true); });
    $('#reset').addEventListener('click', start);
    start();
    new Image().src = 'assets/img/boy-cheer.webp';
  }

  // Sounds are files of the site, so they do not depend on the voices installed on the phone.
  // They play through Web Audio: the acts of the pictures need them at the right moment and need their loudness.
  // If that is not possible, a plain audio element plays them.
  const tracks = {}, playing = new Set();
  let ctx;
  const open = () => {
    if (!ctx && window.AudioContext) {
      ctx = new AudioContext();
      try { navigator.audioSession.type = 'playback'; } catch { /* only iPhones have it: play even with the silent switch on */ }
    }
    if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  };
  addEventListener('pointerdown', open, { capture: true });
  const load = (k) => {
    if (tracks[k]) return tracks[k];
    const t = tracks[k] = { url: `assets/sound/${k}.mp3` };
    t.ready = window.AudioContext ? fetch(t.url).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then((d) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(d)).then((b) => {
        t.buffer = b;
        const d = b.getChannelData(0), n = Math.floor(b.sampleRate * .05), loud = [];
        for (let i = 0; i < d.length; i += n) { let e = 0; const end = Math.min(i + n, d.length); for (let j = i; j < end; j++) e += d[j] * d[j]; loud.push(Math.sqrt(e / n)); }
        const top = Math.max(...loud) || 1;
        t.curve = loud.map((v) => v / top);
      }).catch(() => { t.failed = true; }) : Promise.resolve();
    return t;
  };
  const hush = () => { for (const stop of playing) stop(); playing.clear(); };
  const sound = (k, after = 0, rate = 1) => { // seconds
    const t = load(k), asked = performance.now();
    let node, timer, off = false;
    const stop = () => { off = true; clearTimeout(timer); if (node) { try { node.stop ? node.stop() : node.pause(); } catch { /* not started yet */ } } };
    playing.add(stop);
    const start = () => {
      if (off) return;
      const left = Math.max(0, after - (performance.now() - asked) / 1000);
      if (t.buffer && open()) {
        node = ctx.createBufferSource(); node.buffer = t.buffer; node.playbackRate.value = rate; node.connect(ctx.destination);
        node.onended = () => playing.delete(stop);
        node.start(ctx.currentTime + left);
      } else timer = setTimeout(() => { node = new Audio(t.url); node.playbackRate = rate; node.onended = () => playing.delete(stop); node.play().catch(() => {}); }, left * 1000);
    };
    if (t.buffer) start(); else t.ready.then(start);
  };
  const say = (k) => { hush(); sound(k); };
  const audio = {
    sound,
    length: (k) => (tracks[k] && tracks[k].buffer ? tracks[k].buffer.duration : 0),
    curve: (k) => tracks[k] && tracks[k].curve,
    // When each toot, bark or honk starts, in seconds.
    beats: (k) => {
      const c = audio.curve(k);
      if (!c) return null;
      const list = [];
      c.forEach((v, i) => { if (v > .4 && (i === 0 || c[i - 1] <= .4) && (!list.length || i * .05 - list[list.length - 1] > .2)) list.push(i * .05); });
      return list.length ? list : [0];
    },
  };
  const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const again = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };
  for (const b of document.querySelectorAll('.sounds button')) { load(b.dataset.c); b.addEventListener('click', () => { again(b, 'on'); say(b.dataset.c); }); }

  // Build and say: three animals in three parts. The QR codes on the printed cards open animals.html#cat, #dog and #bird.
  const figure = $('#figure');
  if (figure) {
    const animals = { cat: ['القطة', 'قطة', 'مياو مياو'], dog: ['الكلب', 'كلب', 'هو هو'], bird: ['الكتكوت', 'كتكوت', 'صو صو'] };
    const parts = { feet: 'رجلين', body: 'جسم', head: 'راس' }, keys = Object.keys(animals);
    const now = {}, says = $('#says'), pick = $('#pick');
    const src = (part) => `assets/img/a-${now[part]}-${part}.webp`;
    const tell = () => {
      const whole = keys.find((k) => Object.keys(parts).every((p) => now[p] === k));
      const name = whole ? animals[whole][0] : `راس ${animals[now.head][1]} على جسم ${animals[now.body][1]} ورجلين ${animals[now.feet][1]}`;
      says.innerHTML = `<b>${animals[now.head][2]}</b>${name}`;
      for (const b of pick.children) b.setAttribute('aria-pressed', b.dataset.k === whole);
      for (const b of figure.querySelectorAll('button')) b.setAttribute('aria-label', `${parts[b.dataset.p]} ${animals[now[b.dataset.p]][1]}، دوسي للتبديل`);
    };
    const build = (k) => {
      for (const p in parts) now[p] = k;
      figure.innerHTML = Object.keys(parts).map((p) => `<img class="${p}" src="${src(p)}" width="480" height="720" alt="">`).join('')
        + ['head', 'body', 'feet'].map((p) => `<button type="button" class="${p}" data-p="${p}"></button>`).join('');
      tell();
    };
    const sound = () => { again(says, 'on'); say(now.head); };
    const first = () => build(keys.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'cat');
    pick.innerHTML = keys.map((k) => `<button type="button" data-k="${k}"><img src="assets/img/a-${k}-head.webp" width="480" height="720" alt="">${animals[k][0]}</button>`).join('');
    pick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { build(b.dataset.k); sound(); } });
    figure.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const p = b.dataset.p, img = figure.querySelector(`img.${p}`);
      now[p] = keys[(keys.indexOf(now[p]) + 1) % keys.length];
      img.src = src(p); again(img, 'swap'); tell();
      if (p === 'head') sound();
    });
    $('#hear').addEventListener('click', sound);
    $('#rebuild').addEventListener('click', () => build(now.head));
    addEventListener('hashchange', first);
    first();
    keys.forEach(load);
    for (const k of keys) for (const p in parts) new Image().src = `assets/img/a-${k}-${p}.webp`;
  }

  // Memory: four pairs. Each item is [picture, name].
  const memory = (cards, found, items, end) => {
    const pick = shuffle(items).slice(0, 4);
    let open = [], pairs = 0;
    found.textContent = '';
    cards.innerHTML = shuffle([...pick, ...pick]).map(([i, t]) => `<button type="button" data-i="${i}" data-t="${t}" aria-label="كارت مقلوب"><img src="assets/img/${i}.webp" alt=""></button>`).join('');
    cards.onclick = (e) => {
      const c = e.target.closest('button');
      if (!c || c.classList.contains('up') || open.length === 2) return;
      c.classList.add('up'); c.setAttribute('aria-label', c.dataset.t); open.push(c);
      found.textContent = c.dataset.t;
      if (open.length < 2) return;
      const [a, b] = open;
      if (a.dataset.i === b.dataset.i) {
        a.classList.add('ok'); b.classList.add('ok'); open = []; pairs++;
        found.textContent = pairs === 4 ? 'لقيناهم كلهم، برافو' : `برافو، ${a.dataset.t}`;
        if (pairs === 4 && end) end();
      } else setTimeout(() => {
        for (const x of [a, b]) { x.classList.remove('up'); x.setAttribute('aria-label', 'كارت مقلوب'); }
        if (open[0] === a) open = [];
      }, 1100);
    };
  };
  // pictures of the card boxes: swipe, or press the arrows
  for (const box of document.querySelectorAll('.shots')) {
    const all = [...box.children], pics = document.createElement('div'), dots = document.createElement('div');
    let at = 0;
    pics.className = 'pics'; dots.className = 'dots';
    dots.innerHTML = all.map(() => '<i></i>').join('');
    box.replaceWith(pics); pics.append(box);
    const [back, next] = [['السابقة', '›', -1], ['التالية', '‹', 1]].map(([name, sign, step]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = sign; b.setAttribute('aria-label', `الصورة ${name}`);
      b.addEventListener('click', () => box.scrollBy({ left: all[at + step].getBoundingClientRect().left - box.getBoundingClientRect().left, behavior: 'smooth' }));
      pics.append(b); return b;
    });
    pics.after(dots);
    const mark = () => {
      at = Math.round(Math.abs(box.scrollLeft) / box.clientWidth) || 0;
      [...dots.children].forEach((d, i) => d.classList.toggle('on', i === at));
      back.disabled = at === 0; next.disabled = at === all.length - 1;
    };
    box.addEventListener('scroll', mark, { passive: true }); mark();
  }
  if ($('#cards')) {
    const deal = () => memory($('#cards'), $('#found'), skills.map(([i, t]) => [`w-${i}`, t]));
    $('#again').addEventListener('click', deal);
    deal();
  }

  // Picture games. Five groups, five games each; games.html#animals opens a group and games.html#animals-find a game.
  // A new picture is one line: file g-<name>.webp, the word, and the question of the game «فين؟». What it does when pressed is in acts.js.
  const board = $('#board');
  if (board && window.acts) {
    const groups = {
      animals: { name: 'حيوانات', icon: 'lion', list: [['cat', 'قطة'], ['dog', 'كلب'], ['lion', 'أسد'], ['elephant', 'فيل'], ['monkey', 'قرد'], ['rabbit', 'أرنب'], ['cow', 'بقرة'], ['sheep', 'خروف'], ['duck', 'بطة'], ['frog', 'ضفدعة'], ['turtle', 'سلحفة']] },
      food: { name: 'أكل', icon: 'apple', list: [['apple', 'تفاحة'], ['banana', 'موزة'], ['orange', 'برتقانة'], ['strawberry', 'فراولة'], ['watermelon', 'بطيخة'], ['grapes', 'عنب'], ['carrot', 'جزرة'], ['milk', 'لبن'], ['bread', 'عيش']] },
      things: { name: 'حاجتي', icon: 'teddy', list: [['cup', 'كوباية'], ['spoon', 'معلقة'], ['shoe', 'جزمة'], ['bag', 'شنطة'], ['toothbrush', 'فرشة سنان', 'فين فرشة السنان؟'], ['soap', 'صابونة'], ['teddy', 'دبدوب'], ['umbrella', 'شمسية'], ['key', 'مفتاح']] },
      rides: { name: 'مواصلات', icon: 'train', list: [['car', 'عربية'], ['bus', 'أتوبيس'], ['fire', 'مطافي'], ['train', 'قطر'], ['plane', 'طيارة'], ['helicopter', 'هليكوبتر'], ['tractor', 'جرار'], ['bicycle', 'عجلة'], ['motorcycle', 'موتوسيكل'], ['ambulance', 'إسعاف'], ['boat', 'مركب'], ['rocket', 'صاروخ']] },
      moves: { name: 'حركات', icon: 'k-ball', list: [['k-eat', 'باكل', 'مين بياكل؟'], ['k-bubbles', 'بنفخ', 'مين بينفخ؟'], ['k-ball', 'بشوط', 'مين بيشوط الكورة؟'], ['k-hug', 'بحضن', 'مين بيحضن الدبدوب؟'], ['k-listen', 'بسمع', 'مين بيسمع؟'], ['k-read', 'بقرا', 'مين بيقرا؟'], ['k-teeth', 'بغسل سناني', 'مين بيغسل سنانه؟'], ['k-kiss', 'بوسة', 'مين بيبعت بوسة؟']] },
    };
    const games = { say: 'قول معايا', find: 'فين؟', shadow: 'مين صاحب الضل؟', pairs: 'زي بعض', odd: 'مين الغريب؟' };
    const unfair = ['teddy', 'milk', 'cup']; // they fit two groups, so they are never the odd one
    const praise = ['برافو', 'شاطرين', 'الله عليكم', 'أحسنتم', 'يا سلام'], rounds = 5;
    const pic = (i) => `<img src="assets/img/g-${i}.webp" alt="">`;
    let group = 'animals', game = 'say', timer, actor;
    const leave = () => { clearTimeout(timer); hush(); if (actor) actor.stop(); actor = null; };
    const prepare = (i) => { acts.ready(i); acts.needs(i).forEach(load); };
    const tips = { food: 'دوسوا على الصورة وكلوها، قطمة قطمة', moves: 'دوسوا على الصورة، وبعدها اعملوا الحركة مع بعض' };
    const finish = () => {
      board.innerHTML = `<div class="won" role="status"><img src="assets/img/boy-cheer.webp" alt=""><div><p class="ask">خلصتوا اللعبة، برافو عليكم</p><div class="actions"><button class="btn" type="button" id="more">نلعب تاني</button></div></div></div>`;
      $('#more').addEventListener('click', play);
    };
    const saying = () => {
      const list = groups[group].list;
      let n = 0;
      board.innerHTML = `<div class="card"><button type="button" class="step" data-by="-1" aria-label="اللي قبلها">›</button><button type="button" class="big" id="big"></button><button type="button" class="step" data-by="1" aria-label="اللي بعدها">‹</button></div><p class="tip"></p>`;
      const big = $('#big');
      const show = () => {
        const [i, word] = list[n];
        leave(); prepare(i);
        big.innerHTML = `<span class="scene"></span><b>${word}</b>`;
        actor = acts.mount(big.firstChild, i, audio);
        board.querySelector('.tip').textContent = tips[group] || 'دوسوا على الصورة وشوفوا هتعمل إيه، وقلدوها';
        prepare(list[(n + 1) % list.length][0]);
      };
      board.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.by) { n = (n + +b.dataset.by + list.length) % list.length; show(); again(big, 'in'); return; }
        actor.play();
      };
      show();
    };
    // Choosing games: one question, a few pictures, five rounds. A wrong answer only wiggles, so the child tries again.
    const choosing = () => {
      const list = groups[group].list, turns = shuffle(list).slice(0, rounds);
      const others = Object.keys(groups).filter((k) => k !== group && k !== 'moves').flatMap((k) => groups[k].list).filter(([i]) => !unfair.includes(i));
      let n = 0;
      const next = () => {
        if (n === rounds) return finish();
        const right = game === 'odd' ? shuffle(others)[0] : turns[n];
        const rest = shuffle(list.filter((x) => x !== right)).slice(0, game === 'odd' ? 3 : 2);
        const ask = game === 'find' ? right[2] || `فين ال${right[1]}؟` : game === 'shadow' ? 'مين صاحب الضل ده؟' : 'مين الغريب هنا؟';
        const stars = Array.from({ length: rounds }, (_, k) => `<i class="${k < n ? 'lit' : ''}"></i>`).join('');
        board.innerHTML = `<div class="stars" role="img" aria-label="${n} من ${rounds}">${stars}</div><p class="ask" role="status">${ask}</p>${game === 'shadow' ? `<div class="shade">${pic(right[0])}</div>` : ''}
          <div class="picks" data-n="${rest.length + 1}">${shuffle([right, ...rest]).map(([i, t]) => `<button type="button" data-i="${i}" aria-label="${t}">${pic(i)}<b>${t}</b></button>`).join('')}</div>`;
        let done = false;
        prepare(right[0]);
        board.onclick = (e) => {
          const b = e.target.closest('.picks button');
          if (!b || done) return;
          if (b.dataset.i !== right[0]) { again(b, 'no'); board.querySelector('.ask').textContent = `${ask} جرّبوا تاني`; return; }
          done = true; b.classList.add('ok'); board.classList.add('told');
          board.querySelector('.ask').textContent = `${praise[n % praise.length]}، ${right[1]}`;
          board.querySelectorAll('.stars i')[n++].classList.add('lit');
          // The right picture does its act as a prize.
          const scene = document.createElement('span');
          scene.className = 'scene'; b.querySelector('img').replaceWith(scene);
          actor = acts.mount(scene, right[0], audio);
          const ms = actor.play();
          timer = setTimeout(() => { leave(); board.classList.remove('told'); next(); }, Math.max(2200, ms + 400));
        };
      };
      next();
    };
    const pairing = () => {
      board.innerHTML = '<p class="ask" id="match" role="status"></p><div class="cards"></div>';
      memory(board.querySelector('.cards'), $('#match'), groups[group].list.map(([i, t]) => [`g-${i}`, t]), () => { timer = setTimeout(finish, 1800); });
      $('#match').textContent = 'دوّروا على صورتين زي بعض';
    };
    const play = () => {
      leave();
      board.onclick = null; board.classList.remove('told');
      for (const b of $('#branch').children) b.setAttribute('aria-pressed', b.dataset.k === group);
      for (const b of $('#modes').children) b.setAttribute('aria-pressed', b.dataset.k === game);
      ({ say: saying, pairs: pairing }[game] || choosing)();
    };
    const go = () => {
      const [g, m] = location.hash.slice(1).split('-');
      if (groups[g]) { group = g; game = games[m] ? m : 'say'; }
      play();
    };
    $('#branch').innerHTML = Object.entries(groups).map(([k, g]) => `<button type="button" data-k="${k}">${pic(g.icon)}<b>${g.name}</b></button>`).join('');
    $('#modes').innerHTML = Object.entries(games).map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('');
    const choose = (box, set) => $(box).addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      set(b.dataset.k);
      history.replaceState(null, '', `#${group}-${game}`);
      play();
    });
    choose('#branch', (k) => { group = k; });
    choose('#modes', (k) => { game = k; });
    $('#modes').addEventListener('click', () => $('#modes').scrollIntoView({ block: 'start' })); // the whole game fits under the menu
    addEventListener('hashchange', go);
    go();
  }

  // Store. A toy with price: null shows as coming soon. Set a price in Egyptian pounds and it can be ordered on WhatsApp.
  const toys = [
    { img: 'bricks', name: 'مكعبات تركيب', skill: 'التفكير', price: null },
    { img: 'tower', name: 'برج الحلقات', skill: 'الحركة', price: null },
    { img: 'sorter', name: 'مكعب الأشكال', skill: 'التفكير', price: null },
    { img: 'puzzle', name: 'بازل الحيوانات', skill: 'الكلام', price: null },
    { img: 'beads', name: 'خرز اللضم', skill: 'الحركة', price: null },
    { img: 'emotions', name: 'وشوش المشاعر', skill: 'المشاعر', price: null },
    { img: 'memory', name: 'كروت الذاكرة', skill: 'التركيز', price: null },
    { img: 'music', name: 'آلات موسيقية', skill: 'الأصوات', price: null },
  ];
  const shelf = $('#toys');
  if (shelf) {
    const all = 'الكل', bar = $('#filters');
    const show = (pick) => {
      for (const b of bar.children) b.setAttribute('aria-pressed', b.textContent === pick);
      shelf.innerHTML = toys.filter((t) => pick === all || t.skill === pick).map((t) => {
        const ask = encodeURIComponent(`السلام عليكم، عايزة أطلب: ${t.name}`);
        const buy = t.price === null ? '<em>قريبًا</em>'
          : `<strong>${t.price} جنيه</strong><a class="btn wa small" target="_blank" rel="noopener" href="https://wa.me/201149799452?text=${ask}">اطلبيها</a>`;
        return `<article><img src="assets/img/t-${t.img}.webp" width="640" height="640" alt="" loading="lazy"><h2>${t.name}</h2><p>${t.skill}</p><div>${buy}</div></article>`;
      }).join('');
    };
    bar.innerHTML = [all, ...new Set(toys.map((t) => t.skill))].map((s) => `<button type="button">${s}</button>`).join('');
    bar.addEventListener('click', (e) => { if (e.target.tagName === 'BUTTON') show(e.target.textContent); });
    show(all);
  }

  // Booking. The free slots come from the center's Google Sheet, through booking/Code.gs.
  const booking = $('#booking');
  if (booking) {
    const form = $('#book'), state = $('#state'), error = $('#error'), send = $('#send'), done = $('#booked'), api = booking.dataset.url;
    const newId = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16).padStart(8, '0')).join('');
    const dayName = (d, o) => new Intl.DateTimeFormat('ar-EG-u-nu-latn', { timeZone: 'UTC', ...o }).format(new Date(`${d}T12:00:00Z`));
    const hour = (t) => `<bdi>${+t.slice(0, 2) - 12}:${t.slice(3)}</bdi> م`; // opening hours are all after noon
    const ask = async (options) => {
      const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 30000);
      try { return await (await fetch(api, { ...options, signal: stop.signal })).json(); } finally { clearTimeout(timer); }
    };
    const errors = {
      taken: 'الميعاد ده اتحجز حالًا. اختاري ميعاد تاني.',
      limit: 'فيه مواعيد محجوزة بالرقم ده بالفعل. كلمينا لو محتاجة ميعاد زيادة.',
      invalid: 'راجعي الاسم ورقم الموبايل وجرّبي تاني.',
      server: 'الحجز ما اتأكدش. جرّبي تاني، أو كلمينا على واتساب.',
    };
    let days = [], date = '', time = '', id = newId();
    const draw = () => {
      $('#days').innerHTML = days.map((d) => `<button type="button" data-v="${d.date}" aria-pressed="${d.date === date}"><b>${dayName(d.date, { weekday: 'long' })}</b>${dayName(d.date, { day: 'numeric', month: 'long' })}</button>`).join('');
      $('#hours').innerHTML = days.find((d) => d.date === date).times.map((t) => `<button type="button" data-v="${t}" aria-pressed="${t === time}">${hour(t)}</button>`).join('');
    };
    const refresh = async () => {
      let got;
      try { got = await ask(); } catch { got = {}; }
      days = got.ok ? got.days : [];
      form.hidden = !days.length;
      state.hidden = !!days.length;
      if (!days.length) { state.textContent = got.ok ? 'مفيش مواعيد فاضية دلوقتي. كلمينا ونشوف لك ميعاد.' : 'مش قادرين نجيب المواعيد دلوقتي. جرّبي بعد شوية، أو كلمينا على واتساب.'; return; }
      if (!days.some((d) => d.date === date)) date = days[0].date;
      if (!days.find((d) => d.date === date).times.includes(time)) time = '';
      draw();
    };
    const choose = (box, set) => $(box).addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || send.disabled) return;
      set(b.dataset.v); id = newId(); error.textContent = ''; draw();
      $(`${box} [data-v="${b.dataset.v}"]`).focus({ preventScroll: true });
    });
    choose('#days', (v) => { date = v; time = ''; });
    choose('#hours', (v) => { time = v; });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (send.disabled) return;
      if (!time) { error.textContent = 'اختاري الساعة الأول.'; $('#hours button').focus(); return; }
      const f = form.elements;
      error.textContent = ''; send.disabled = true; send.textContent = 'بنأكد الحجز…';
      let got;
      // Plain text avoids a CORS preflight, which Apps Script does not answer. The same id makes a second try safe.
      try { got = await ask({ method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ id, date, time, name: f.name.value, phone: f.phone.value, consent: f.consent.checked, website: f.website.value }) }); } catch { got = {}; }
      if (got.ok) {
        const when = `${dayName(got.date, { weekday: 'long', day: 'numeric', month: 'long' })}، الساعة ${hour(got.time)}`, early = got.early ?? 10;
        const place = '105 شارع مصر حلوان الزراعي، حدائق المعادي', map = booking.dataset.map;
        const mins = early === 0 ? '' : `<li>تعالوا قبل الميعاد بـ<bdi>${early}</bdi> ${early > 2 && early < 11 ? 'دقايق' : 'دقيقة'}، عشان طفلك ياخد على المكان ويبدأ وهو مرتاح.</li>`;
        const start = got.date.replaceAll('-', '') + 'T' + got.time.replace(':', '') + '00', half = +got.time.slice(0, 2) * 60 + +got.time.slice(3) + 30;
        const end = `${start.slice(0, 9)}${String(Math.floor(half / 60)).padStart(2, '0')}${String(half % 60).padStart(2, '0')}00`;
        const cal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('ميعاد في مركز بناء')}&dates=${start}/${end}&ctz=Africa/Cairo&location=${encodeURIComponent(place)}`;
        const note = encodeURIComponent(`ميعادنا في مركز بناء: ${when.replace(/<[^>]+>/g, '')}\nالعنوان: ${place}\n${map}`);
        for (const x of $('#intro').children) x.hidden = true;
        form.hidden = true; form.reset(); done.hidden = false;
        done.innerHTML = `<div class="yes"><img src="assets/img/boy-cheer.webp" alt=""><div><h1>حجزك اتأكد، ومستنيينكم</h1><p class="when">${when}</p></div></div>
          <a class="where" target="_blank" rel="noopener" href="${map}"><span><b>${place}</b>افتحي الطريق على الخريطة</span></a>
          <h2>قبل ما تيجوا</h2>
          <ul>${mins}<li>اتأكدي إن طفلك أكل ومش جعان، ودخل الحمام قبل الميعاد.</li><li>لو عندك تقارير أو تقييمات قديمة لطفلك، هاتيها معاكي.</li><li>لو هتتأخري أو الميعاد مبقاش مناسب، كلمينا.</li></ul>
          <div class="actions"><a class="btn" target="_blank" rel="noopener" href="${cal}">ضيفي الميعاد للتقويم</a><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${note}">ابعتي التفاصيل على واتساب</a></div>`;
        scrollTo({ top: 0 });
        done.focus({ preventScroll: true });
      } else {
        error.textContent = errors[got.error] || errors.server;
        if (got.error === 'taken') await refresh();
      }
      send.disabled = false; send.textContent = 'أكّدي الحجز';
    });
    refresh();
  }

  // Scrolling: a bar under the menu fills up, and each block comes in when it is reached.
  // Only what is still below the screen is hidden, so nothing stays invisible without this script.
  const bar = document.createElement('div');
  bar.className = 'progress';
  $('.top').append(bar);
  const fill = () => {
    const room = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${room > 0 ? Math.min(1, scrollY / room) : 0})`;
  };
  addEventListener('scroll', fill, { passive: true });
  addEventListener('resize', fill);
  fill();

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const parts = 'section h2, section .lead, .petals > a, .more, .skills > button, .stage, .steps li, .sounds > button, .moves figure, '
      + '.cards, .toys > article, .doors a, .about .wrap > img, .about .wrap > div, .rows article > *, .who li, .how li, .nets > a, .contact .wrap > img, .actions, footer .wrap';
    const seen = new IntersectionObserver((list) => {
      for (const { target: el, isIntersecting, boundingClientRect: r } of list) {
        if (!isIntersecting && r.top > 0) continue;
        seen.unobserve(el);
        el.classList.replace('hid', 'show');
        setTimeout(() => el.classList.remove('show'), 2200);
      }
    }, { rootMargin: '0px 0px -7% 0px' });
    for (const el of document.querySelectorAll(parts)) {
      if (el.getBoundingClientRect().top < innerHeight || el.parentElement.closest('.hid')) continue;
      const row = [...el.parentElement.children].filter((x) => x.tagName === el.tagName);
      const cols = getComputedStyle(el.parentElement).gridTemplateColumns.split(' ').length;
      el.style.setProperty('--d', `${el.matches('h2, .lead, .stage') ? 0 : (row.indexOf(el) % cols) * 90}ms`);
      el.classList.add('hid');
      seen.observe(el);
    }
  }
}
