const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

// Video: di versi 1 file, data video ada di window.MEDIA
const urls = {};
function videoURL(name) {
  if (!window.MEDIA) return `assets/${name}.mp4`;
  if (!urls[name]) {
    const bytes = Uint8Array.from(atob(MEDIA[name]), c => c.charCodeAt(0));
    urls[name] = URL.createObjectURL(new Blob([bytes], { type: 'video/mp4' }));
  }
  return urls[name];
}
const previews = $$('video[data-v]');
previews.forEach(v => { v.muted = true; v.src = videoURL(v.dataset.v); v.play().catch(() => {}); });

const modal = $('#modal'), full = $('#full');
$$('.vids button').forEach(b => b.onclick = () => {
  previews.forEach(v => v.pause());
  full.src = videoURL(b.firstElementChild.dataset.v);
  full.muted = false;
  modal.classList.add('open');
  document.body.classList.add('lock');
  full.play().catch(() => {});
});
function closeModal() {
  if (!modal.classList.contains('open')) return;
  full.pause();
  modal.classList.remove('open');
  document.body.classList.remove('lock');
  previews.forEach(v => v.play().catch(() => {}));
}
$('#close').onclick = closeModal;
modal.onclick = e => { if (e.target === modal) closeModal(); };

// Menu HP dan dropdown
const nav = $('nav'), drop = $('.drop'), burger = $('.burger'), caret = $('.drop>button');
function closeMenu() {
  nav.classList.remove('open'); drop.classList.remove('open');
  burger.setAttribute('aria-expanded', false); caret.setAttribute('aria-expanded', false);
}
burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
caret.onclick = () => caret.setAttribute('aria-expanded', drop.classList.toggle('open'));
$$('nav a').forEach(a => a.addEventListener('click', () => { closeMenu(); a.blur(); }));
document.addEventListener('click', e => { if (!e.target.closest('header')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); closeModal(); } });

// Menu aktif dan back to top
const sections = $$('section');
function onScroll() {
  let id = sections[0].id;
  sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) id = s.id; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 4) id = 'contact';
  $$('.nl').forEach(a => a.classList.toggle('on', a.hash === '#' + id));
  $('#top').classList.toggle('show', scrollY > 500);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
$('#top').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

// Scroll reveal
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
  }), { threshold: 0.08 });
  $$('.reveal').forEach(el => io.observe(el));
} else $$('.reveal').forEach(el => el.classList.add('show'));

// Spotlight (semua perangkat) dan tilt (desktop)
$$('.card').forEach(c => {
  c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    c.style.setProperty('--x', x + 'px');
    c.style.setProperty('--y', y + 'px');
    if (fine) c.style.transform = `perspective(1200px) rotateX(${(0.5 - y / r.height) * 4}deg) rotateY(${(x / r.width - 0.5) * 4}deg)`;
  });
  c.addEventListener('pointerleave', () => c.style.transform = '');
});

// Magnetic button dan custom cursor (desktop)
if (fine) {
  $$('.btn').forEach(b => {
    b.addEventListener('mousemove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
    });
    b.addEventListener('mouseleave', () => b.style.transform = '');
  });
  const cur = $('#cursor');
  addEventListener('mousemove', e => {
    cur.style.display = 'block';
    cur.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    cur.classList.toggle('big', !!e.target.closest('a, button, .card'));
  });
  document.documentElement.addEventListener('mouseleave', () => cur.style.display = 'none');
}
