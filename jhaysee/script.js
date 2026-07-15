const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

const header = $('.site-header');
const nav = $('#nav-list');
const menuToggle = $('.menu-toggle');
const progress = $('.progress span');

menuToggle.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', isOpen);
});

$$('#nav-list a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

function updateScrollUI() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${maxScroll ? (window.scrollY / maxScroll) * 100 : 0}%`;
  header.style.background = window.scrollY > 30 ? 'rgba(7, 17, 27, .89)' : 'transparent';
  header.style.backdropFilter = window.scrollY > 30 ? 'blur(12px)' : 'none';
}
window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('visible'));
}, { threshold: 0.12 });
$$('.reveal').forEach((element) => revealObserver.observe(element));

const sections = $$('main section[id]');
const navLinks = $$('#nav-list a');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
  });
}, { rootMargin: '-40% 0px -50% 0px' });
sections.forEach((section) => navObserver.observe(section));

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const parallaxItems = $$('[data-parallax]');
  window.addEventListener('pointermove', (event) => {
    const x = event.clientX / window.innerWidth - .5;
    const y = event.clientY / window.innerHeight - .5;
    parallaxItems.forEach((item) => {
      const depth = Number(item.dataset.parallax);
      item.style.translate = `${x * depth * 115}px ${y * depth * 80}px`;
    });
  }, { passive: true });
}

$$('[data-detail]').forEach((button) => button.addEventListener('click', () => {
  $('.detail-panel').textContent = button.dataset.detail;
  $$('.desk-tools button').forEach((item) => item.setAttribute('aria-pressed', 'false'));
  button.setAttribute('aria-pressed', 'true');
}));

const modal = $('#modal');
const modalTitle = $('#modal-title');
const modalDescription = $('#modal-description');
const modalType = $('#modal-type');
function showModal(item, type) {
  const [title, description] = item.dataset[type].split('|');
  modalTitle.textContent = title;
  modalDescription.innerHTML = description || '';
  modalType.textContent = type === 'project' ? 'PROJECT DETAILS' : 'CERTIFICATE DETAILS';
  modal.showModal();
}
$$('[data-project]').forEach((card) => {
  card.addEventListener('click', () => showModal(card, 'project'));
  card.addEventListener('keydown', (event) => event.key === 'Enter' && showModal(card, 'project'));
});
$$('[data-certificate]').forEach((card) => card.addEventListener('click', () => showModal(card, 'certificate')));
$('.modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', (event) => event.target === modal && modal.close());

$('#contact-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const formData = new FormData(form);
  const name = formData.get('name')?.toString().trim() || 'there';
  const email = formData.get('email')?.toString().trim() || '';
  const message = formData.get('message')?.toString().trim() || '';
  const status = $('.form-status');
  const emailSettings = window.PORTFOLIO_CONFIG?.emailjs;
  const hasEmailJsConfig = Boolean(emailSettings?.publicKey && emailSettings?.serviceId && emailSettings?.templateId);
  const useEmailJs = hasEmailJsConfig && typeof window.emailjs?.sendForm === 'function';

  if (!useEmailJs) {
    const recipient = emailSettings?.recipientEmail || 'jhaysee959@gmail.com';
    const mailtoLink = `mailto:${recipient}?subject=${encodeURIComponent(`Portfolio contact from ${name}`)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;
    window.location.href = mailtoLink;
    status.textContent = `Thanks, ${name}. Your email app has been opened with your message.`;
    form.reset();
    return;
  }

  status.textContent = 'Sending your message…';
  try {
    window.emailjs.init({ publicKey: emailSettings.publicKey });
    await window.emailjs.sendForm(emailSettings.serviceId, emailSettings.templateId, form);
    status.textContent = `Thanks, ${name}. Your message is on its way.`;
    form.reset();
  } catch (error) {
    const recipient = emailSettings?.recipientEmail || 'jhaysee959@gmail.com';
    const mailtoLink = `mailto:${recipient}?subject=${encodeURIComponent(`Portfolio contact from ${name}`)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;
    window.location.href = mailtoLink;
    status.textContent = `Thanks, ${name}. Your email app has been opened with your message.`;
    form.reset();
  }
});

let secretClicks = 0;
let secretTimer;
$('.secret-trigger').addEventListener('click', () => {
  secretClicks += 1;
  clearTimeout(secretTimer);
  secretTimer = setTimeout(() => { secretClicks = 0; }, 1700);
  if (secretClicks === 5) {
    document.body.classList.toggle('secret-mode');
    $('.form-status').textContent = '✦ Secret console unlocked: the sky is the starting line.';
    secretClicks = 0;
  }
});

function showGalleryPreview(src, alt) {
  const gallery = modalDescription.querySelector('.hotel-gallery');
  if (!gallery) return;

  let preview = modalDescription.querySelector('.hotel-inline-preview');
  if (!preview) {
    preview = document.createElement('div');
    preview.className = 'hotel-inline-preview';
    preview.innerHTML = '<img src="" alt="" />';
    gallery.before(preview);
  }

  const previewImage = preview.querySelector('img');
  previewImage.src = src;
  previewImage.alt = alt;
  preview.hidden = false;
  preview.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

document.addEventListener('click', (event) => {
  const trigger = event.target.closest('.gallery-trigger');
  if (!trigger) return;
  event.preventDefault();
  showGalleryPreview(trigger.dataset.full, trigger.dataset.alt || '');
});

$('#year').textContent = new Date().getFullYear();
