// Número do WhatsApp que recebe as mensagens (só dígitos, com DDI e DDD, ex.: 5571999999999).
// Vazio: o WhatsApp abre com a mensagem pronta e a pessoa escolhe o contato.
const WHATSAPP_NUMBER = '5571999418173';

document.documentElement.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Menu ---------- */
const header = document.querySelector('.site-header');
const nav = document.getElementById('menu');
const toggle = document.querySelector('.menu-toggle');
function setMenu(open) {
  nav.classList.toggle('open', open);
  header.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

/* ---------- Agendamento pelo WhatsApp ---------- */
const dialog = document.getElementById('appointment');
const form = document.getElementById('appointment-form');
const procedure = document.getElementById('procedure');
document.querySelectorAll('[data-agendar]').forEach(btn => btn.addEventListener('click', e => {
  e.preventDefault();
  procedure.value = btn.dataset.procedure || 'Quero uma indicação';
  setMenu(false);
  dialog.showModal();
}));
document.getElementById('close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const choice = procedure.value;
  const text = choice === 'Quero uma indicação'
    ? 'Olá! Vim pelo site da Ofício Barbearia e gostaria de agendar um horário. Pode me ajudar a escolher o serviço?'
    : `Olá! Vim pelo site da Ofício Barbearia e gostaria de agendar: ${choice}. Quais horários estão disponíveis?`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  dialog.close();
});

/* ---------- Header e botão flutuante ao rolar ---------- */
const floatBtn = document.querySelector('.wa-float');
const heroFrame = document.querySelector('.hero-frame');
function onScroll() {
  header.classList.toggle('scrolled', scrollY > 40);
  floatBtn.classList.toggle('visible', heroFrame.getBoundingClientRect().bottom < 100);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ---------- Revelação ao entrar na tela ---------- */
const io = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  en.target.classList.add('in');
  io.unobserve(en.target);
}), { threshold: 0.14, rootMargin: '0px 0px -50px 0px' });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---------- Contadores ---------- */
const counters = new IntersectionObserver(entries => entries.forEach(en => {
  if (!en.isIntersecting) return;
  const el = en.target, end = +el.dataset.count, pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
  counters.unobserve(el);
  if (reduce) return;
  const t0 = performance.now(), dur = 1400;
  (function tick(t) {
    const p = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
    el.textContent = pre + v + suf;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}), { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach(el => counters.observe(el));

/* ---------- Antes e depois ---------- */
document.querySelectorAll('.ba').forEach(frame => {
  const range = frame.querySelector('input');
  if (!range) return;
  const set = v => { frame.style.setProperty('--pos', v + '%'); range.value = v; };
  range.addEventListener('input', () => set(range.value));
  frame.addEventListener('mousemove', e => {
    const r = frame.getBoundingClientRect();
    set(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
  });
});

/* ---------- Como funciona: etapas que giram no arco ---------- */
const proc = document.querySelector('.process-frame');
if (proc) {
  const steps = [...proc.querySelectorAll('.step')];
  const dots = [...proc.querySelectorAll('.step-dots button')];
  const path = proc.querySelector('.arc path');
  const svg = proc.querySelector('.arc');
  const marker = proc.querySelector('.orbit-dot');
  const orbit = proc.querySelector('.orbit');
  const stops = [0.2, 0.5, 0.8];
  let current = 0, frac = stops[0], timer;
  // o marcador passa a ser posicionado direto no quadro, seguindo o arco
  proc.appendChild(marker); orbit.remove();
  Object.assign(marker.style, { position: 'absolute', top: '0', left: '0', transform: 'none' });
  function place(f) {
    if (getComputedStyle(svg).display === 'none' || innerWidth <= 760) { marker.style.display = 'none'; return; }
    marker.style.display = '';
    const len = path.getTotalLength(), pt = path.getPointAtLength(len * f);
    const s = svg.getBoundingClientRect(), p = proc.getBoundingClientRect();
    const x = s.left - p.left + pt.x * s.width / 1000, y = s.top - p.top + pt.y * s.height / 520;
    marker.style.translate = `${x - 40}px ${y - 40}px`;
  }
  function go(i, user) {
    current = i;
    steps.forEach((s, k) => s.classList.toggle('active', k === i));
    dots.forEach((d, k) => d.setAttribute('aria-selected', String(k === i)));
    const from = frac, to = stops[i], t0 = performance.now(), dur = reduce ? 0 : 1100;
    (function tick(t) {
      const p = dur ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - p, 4);
      frac = from + (to - from) * e; place(frac);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
    if (user) restart();
  }
  function restart() { clearInterval(timer); if (!reduce) timer = setInterval(() => go((current + 1) % steps.length), 4200); }
  dots.forEach((d, k) => d.addEventListener('click', () => go(k, true)));
  addEventListener('resize', () => place(frac));
  new IntersectionObserver(([en]) => { if (en.isIntersecting) { place(frac); restart(); } else clearInterval(timer); }, { threshold: 0.3 }).observe(proc);
  place(frac);
}

/* ---------- Leque do topo: leve movimento com o mouse ---------- */
const fan = document.querySelector('.fan');
if (fan && !reduce && matchMedia('(hover: hover)').matches) {
  heroFrame.addEventListener('mousemove', e => {
    const r = heroFrame.getBoundingClientRect();
    const dx = (e.clientX - r.left) / r.width - 0.5;
    fan.style.transform = `rotate(${dx * 6}deg)`;
  });
  fan.style.transition = 'transform 1.2s cubic-bezier(.16,1,.3,1)';
}
