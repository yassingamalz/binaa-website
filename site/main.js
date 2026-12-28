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
    for (const img of root.querySelectorAll('img')) if (!img.complete || !img.naturalWidth) img.classList.add('wait');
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
  const tracks = {};
  const load = (k) => { if (!tracks[k]) { tracks[k] = new Audio(`assets/sound/${k}.mp3`); tracks[k].preload = 'auto'; } return tracks[k]; };
  const say = (k) => {
    for (const x in tracks) tracks[x].pause();
    const s = load(k);
    s.currentTime = 0;
    s.play().catch(() => {});
  };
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

  // Memory: four pairs.
  const cards = $('#cards');
  if (cards) {
    const found = $('#found');
    let open = [], pairs = 0;
    const deal = () => {
      const pick = [...skills].sort(() => Math.random() - 0.5).slice(0, 4);
      const deck = [...pick, ...pick].sort(() => Math.random() - 0.5);
      open = []; pairs = 0; found.textContent = '';
      cards.innerHTML = deck.map(([i, t]) => `<button type="button" data-i="${i}" data-t="${t}" aria-label="كارت مقلوب"><img src="assets/img/w-${i}.webp" alt=""></button>`).join('');
    };
    cards.addEventListener('click', (e) => {
      const c = e.target.closest('button');
      if (!c || c.classList.contains('up') || open.length === 2) return;
      c.classList.add('up'); c.setAttribute('aria-label', c.dataset.t); open.push(c);
      found.textContent = c.dataset.t;
      if (open.length < 2) return;
      const [a, b] = open;
      if (a.dataset.i === b.dataset.i) {
        a.classList.add('ok'); b.classList.add('ok'); open = []; pairs++;
        found.textContent = pairs === 4 ? 'لقيناهم كلهم، برافو' : `برافو، ${a.dataset.t}`;
      } else setTimeout(() => {
        for (const x of [a, b]) { x.classList.remove('up'); x.setAttribute('aria-label', 'كارت مقلوب'); }
        if (open[0] === a) open = [];
      }, 1100);
    });
    $('#again').addEventListener('click', deal);
    deal();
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
