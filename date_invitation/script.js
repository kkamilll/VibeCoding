document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const TEXT = {
    pl: {
      title: 'Mam do Ciebie pytanie...',
      no: 'NIE',
      dodge: ['Na pewno? 🥺', 'Pomyśl jeszcze raz 💖', 'Oj weź! 😂', 'Zastanów się 🤫', 'Dam Ci czekoladki 🍫', 'Nie klikniesz mnie 😜', 'Ciągle próbujesz? 😏', 'Będę płakać 😭', 'No weeeź 👉👈', 'Kliknij TAK! 🥰'],
      what: 'Co', when: 'Kiedy', time: 'O której',
      activity: { coffee: 'kawa i coś słodkiego', dinner: 'pyszna kolacja', walk: 'spacer i lody', surprise: 'niespodzianka' },
      copy: 'Skopiuj plan', copied: 'Skopiowano ✓', copyFailed: 'Skopiuj ręcznie:',
      intro: 'Zaproszenie na randkę przyjęte! 😍', outro: 'Już nie mogę się doczekać! 🥰',
      locale: 'pl-PL',
    },
    en: {
      title: 'I have a question for you...',
      no: 'NO',
      dodge: ['Are you sure? 🥺', 'Think again 💖', 'Oh come on! 😂', 'Think about it 🤫', "I'll give you chocolates 🍫", "You won't click me 😜", 'Still trying? 😏', "I'll cry 😭", 'Oh please 👉👈', 'Click YES! 🥰'],
      what: 'What', when: 'When', time: 'What time',
      activity: { coffee: 'coffee and sweets', dinner: 'a tasty dinner', walk: 'a walk and ice cream', surprise: 'a surprise' },
      copy: 'Copy the plan', copied: 'Copied ✓', copyFailed: 'Copy it manually:',
      intro: 'Date invitation accepted! 😍', outro: "Can't wait! 🥰",
      locale: 'en-US',
    },
  };
  const t = () => TEXT[VibeLang.current];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Ekrany */
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === id));
    if (id !== 'invite-screen') resetNoButton();
    window.scrollTo({ top: 0 });
  }

  /* Uciekający przycisk */
  const noBtn = $('no-btn');
  let dodges = 0;

  function renderNoButton() {
    const list = t().dodge;
    noBtn.textContent = dodges === 0 ? t().no : list[(dodges - 1) % list.length];
  }

  function resetNoButton() {
    dodges = 0;
    noBtn.classList.remove('dodging');
    noBtn.style.left = noBtn.style.top = '';
    $('answers').appendChild(noBtn);
    renderNoButton();
  }

  function dodge() {
    dodges += 1;
    renderNoButton();
    // Karta ma animację i przycina zawartość, więc uciekający przycisk musi wyjść poza nią.
    if (noBtn.parentElement !== document.body) document.body.appendChild(noBtn);
    noBtn.classList.add('dodging');

    const pad = 20;
    const spanX = Math.max(0, innerWidth - noBtn.offsetWidth - pad * 2);
    const spanY = Math.max(0, innerHeight - noBtn.offsetHeight - pad * 2);
    const yes = $('yes-btn').getBoundingClientRect();
    let x = pad;
    let y = pad;
    for (let i = 0; i < 20; i++) {
      x = pad + Math.random() * spanX;
      y = pad + Math.random() * spanY;
      const coversYes = x < yes.right + pad && x + noBtn.offsetWidth > yes.left - pad
        && y < yes.bottom + pad && y + noBtn.offsetHeight > yes.top - pad;
      if (!coversYes) break;
    }
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
  }

  noBtn.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') dodge(); });
  noBtn.addEventListener('click', dodge);

  /* Plan */
  const form = $('plan-form');
  const customDate = $('custom-date');
  const customTime = $('custom-time');
  let plan = null;

  // Data w strefie użytkownika; toISOString() liczy w UTC i wieczorem myli dzień.
  const toInputDate = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

  function daysFromNow(days) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return d;
  }

  function nextWeekday(weekday) {
    const ahead = (weekday - new Date().getDay() + 7) % 7;
    return daysFromNow(ahead || 7);
  }

  function syncCustomFields() {
    const dateOn = form.elements.day.value === 'custom';
    const timeOn = form.elements.time.value === 'custom';
    customDate.min = toInputDate(new Date());
    if (dateOn && !customDate.value) customDate.value = toInputDate(daysFromNow(1));
    customDate.classList.toggle('hidden', !dateOn);
    customTime.classList.toggle('hidden', !timeOn);
    customDate.disabled = !dateOn;
    customTime.disabled = !timeOn;
    customDate.required = dateOn;
    customTime.required = timeOn;
  }
  form.addEventListener('change', syncCustomFields);
  syncCustomFields();

  function planRows() {
    const date = plan.date.toLocaleDateString(t().locale, { weekday: 'long', day: 'numeric', month: 'long' });
    return [[t().what, t().activity[plan.activity]], [t().when, date], [t().time, plan.time]];
  }

  const planMessage = () => [t().intro, '', ...planRows().map(([k, v]) => `${k}: ${v}`), '', t().outro].join('\n');

  function renderPlan() {
    $('copy-btn').textContent = t().copy;
    if (!plan) return;
    $('summary').replaceChildren(...planRows().flatMap(([label, value]) => {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      return [dt, dd];
    }));
    $('sms-btn').href = `sms:?&body=${encodeURIComponent(planMessage())}`;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { activity, day, time } = form.elements;
    plan = {
      activity: activity.value,
      date: day.value === 'custom' ? new Date(`${customDate.value}T12:00`) : nextWeekday(Number(day.value)),
      time: time.value === 'custom' ? customTime.value : time.value,
    };
    renderPlan();
    showScreen('final-screen');
    celebrate();
  });

  $('copy-btn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(planMessage());
      $('copy-btn').textContent = t().copied;
      setTimeout(() => { $('copy-btn').textContent = t().copy; }, 2000);
    } catch {
      prompt(t().copyFailed, planMessage());
    }
  });

  $('start-btn').addEventListener('click', () => showScreen('invite-screen'));
  $('restart-btn').addEventListener('click', () => showScreen('plan-screen'));
  $('yes-btn').addEventListener('click', () => {
    celebrate();
    showScreen('plan-screen');
  });

  /* Serca w tle */
  function addHeart() {
    if (document.hidden) return;
    const heart = document.createElement('span');
    heart.textContent = '❤';
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${0.8 + Math.random() * 1.3}rem`;
    heart.style.animationDuration = `${7 + Math.random() * 6}s`;
    heart.addEventListener('animationend', () => heart.remove());
    $('hearts').appendChild(heart);
  }
  if (!reducedMotion) {
    for (let i = 0; i < 5; i++) addHeart();
    setInterval(addHeart, 900);
  }

  /* Konfetti */
  const canvas = $('confetti');
  const ctx = canvas.getContext('2d');
  const COLORS = ['#b8324f', '#d98a96', '#e9c4c0', '#e2a93b', '#6f9a6a'];
  let pieces = [];
  let running = false;

  function celebrate() {
    if (reducedMotion) return;
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    for (let i = 0; i < 140; i++) {
      const left = i % 2 === 0;
      const angle = (left ? 60 : 120) + (Math.random() - 0.5) * 60;
      const speed = 7 + Math.random() * 13;
      pieces.push({
        x: left ? 0 : canvas.width,
        y: canvas.height * 0.75,
        vx: Math.cos((angle * Math.PI) / 180) * speed,
        vy: -Math.sin((angle * Math.PI) / 180) * speed,
        size: 5 + Math.random() * 6,
        color: COLORS[i % COLORS.length],
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.25,
        life: 1,
      });
    }
    if (!running) {
      running = true;
      requestAnimationFrame(drawConfetti);
    }
  }

  function drawConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces = pieces.filter((p) => p.life > 0 && p.y < canvas.height + 30);
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.24;
      p.vx *= 0.99;
      p.rot += p.spin;
      p.life -= 0.009;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    }
    running = pieces.length > 0;
    if (running) requestAnimationFrame(drawConfetti);
  }

  /* Język */
  function applyLanguage() {
    document.title = t().title;
    renderNoButton();
    renderPlan();
  }
  VibeLang.onChange(applyLanguage);
  applyLanguage();
});
