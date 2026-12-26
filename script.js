const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

// Video: versi 1 file menyimpan data video langsung di src, diubah ke Blob agar lancar di HP
const urls = {};
function videoURL(name) { return urls[name] || `assets/${name}.mp4`; }
function toBlob(data) {
  const bytes = Uint8Array.from(atob(data.split(',')[1]), c => c.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: 'video/mp4' }));
}
const previews = $$('video[data-v]');
previews.forEach(v => {
  const name = v.dataset.v, data = v.getAttribute('src');
  v.muted = true;
  if (data.startsWith('data:')) {
    try {
      urls[name] = toBlob(data);
      v.onerror = () => { v.onerror = null; urls[name] = data; v.src = data; v.play().catch(() => {}); };
      v.src = urls[name];
    } catch (e) { urls[name] = data; }
  }
  v.play().catch(() => {});
});
// Jika autoplay ditahan (mis. mode hemat daya), putar saat layar disentuh
addEventListener('pointerdown', () => {
  if (!document.querySelector('#modal.open')) previews.forEach(v => v.play().catch(() => {}));
});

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

// Bahasa Indonesia / English
const EN = {
  'Pengalaman': 'Experience', 'Pengalaman Kerja': 'Work Experience', 'Pengalaman kerja': 'Work experience',
  'Terbiasa di bidang IT support, pelayanan, dan pengasuhan anak, serta membuat web dan video animasi AI.': 'Experienced in IT support, service, and childcare, and creates websites and AI animation videos.',
  'Lihat karya saya': 'View my work', 'Hubungi saya': 'Contact me', 'Lihat Project': 'View Project',
  'Merawat anak usia 3 bulan - 3 tahun dan mendukung tumbuh kembangnya.': 'Cared for children aged 3 months to 3 years and supported their growth and development.',
  'Taking order, serving, billing customer, dan membantu social media marketing.': 'Took orders, served and billed customers, and helped with social media marketing.',
  'Membuat coffee sesuai pesanan, menjaga kebersihan area, dan report harian.': 'Made coffee to order, kept the area clean, and prepared daily reports.',
  'Fakultas Farmasi Universitas Indonesia, Magang (2019)': 'Faculty of Pharmacy, Universitas Indonesia, Internship (2019)',
  'Troubleshooting komputer dan jaringan untuk dosen dan mahasiswa.': 'Troubleshot computers and networks for lecturers and students.',
  'Menjual produk minuman hingga mencapai target penjualan.': 'Sold beverage products and reached sales targets.',
  'Web aplikasi manajemen keuangan pribadi.': 'A personal finance management web app.',
  'Catat pemasukan dan pengeluaran, lihat saldo dan riwayat transaksi, data tersimpan rapi dan mudah dipantau setiap hari.': 'Record income and expenses, view your balance and transaction history, with data neatly stored and easy to monitor every day.',
  'Web menu digital untuk pemesanan makanan.': 'A digital web menu for ordering food.',
  'Tamu lihat menu dari HP, pilih menu masuk keranjang, checkout pesanan langsung dari meja tanpa nunggu pelayan catat manual.': 'Guests browse the menu on their phone, add items to the cart, and check out from the table without waiting for a waiter to write the order down.',
  'Sistem kasir / POS dashboard untuk Kedai Bakor.': 'A cashier system / POS dashboard for Kedai Bakor.',
  'Orderan dari menu digital masuk real-time ke kasir, pembayaran Cash dan QRIS, riwayat transaksi, laporan pemasukan harian dan bulanan.': 'Orders from the digital menu reach the cashier in real time, with Cash and QRIS payments, transaction history, and daily and monthly income reports.',
  'Undangan pernikahan digital Mila & Milo.': 'A digital wedding invitation for Mila & Milo.',
  'Cover Buka Undangan dengan nama tamu otomatis dari link ?to=Nama+Tamu, countdown hari H, info akad nikah, wedding gift QR, RSVP kehadiran, dan kirim ucapan.': 'An "Open Invitation" cover with the guest name filled in from the ?to=Nama+Tamu link, a wedding day countdown, ceremony details, a wedding gift QR, RSVP, and guest wishes.',
  'Video animasi yang dibuat dengan AI.': 'Animated videos made with AI.',
  'Pembuatan karakter, gerakan, dan editing video menggunakan tools AI.': 'Character creation, motion, and video editing using AI tools.',
  'Web dan aplikasi': 'Web and apps', 'Web menu dan food ordering': 'Web menu and food ordering', 'Undangan digital': 'Digital invitations',
  'Pembuatan karakter': 'Character creation', 'Gerakan animasi': 'Animation', 'Editing video': 'Video editing',
  'Troubleshooting komputer dan jaringan': 'Computer and network troubleshooting',
  'Pelayanan customer dan penjualan': 'Customer service and sales', 'Perawatan anak': 'Childcare', 'Kontak': 'Contact'
};
const texts = [], walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walker.nextNode()) {
  const n = walker.currentNode, id = n.nodeValue;
  if (Object.hasOwn(EN, id)) texts.push([n, id]);
}
const langBtn = $('.lang');
function setLang(lang) {
  texts.forEach(([n, id]) => n.nodeValue = lang === 'en' ? EN[id] : id);
  document.documentElement.lang = lang;
  langBtn.textContent = lang === 'en' ? 'ID' : 'EN';
  langBtn.setAttribute('aria-label', lang === 'en' ? 'Ganti ke Bahasa Indonesia' : 'Switch to English');
  try { localStorage.setItem('lang', lang); } catch (e) {}
}
langBtn.onclick = () => setLang(document.documentElement.lang === 'en' ? 'id' : 'en');
let saved = 'id';
try { saved = localStorage.getItem('lang') || 'id'; } catch (e) {}
setLang(saved);
