const loader = document.querySelector('#journey-loader');
const loaderFill = document.querySelector('.loader-route span');
const loaderPercent = document.querySelector('.loader-status i');

let loaderProgress = 0;
const loaderTimer = setInterval(() => {
  loaderProgress = Math.min(loaderProgress + Math.ceil(Math.random() * 11), 100);
  loaderFill.style.width = `${loaderProgress}%`;
  loaderPercent.textContent = `${loaderProgress}%`;
  if (loaderProgress === 100) {
    clearInterval(loaderTimer);
    setTimeout(() => loader.classList.add('is-complete'), 420);
  }
}, 135);

const roleTyping = document.querySelector('.role-typing');
const roles = ['Tourism Graduate', 'Executive Assistant', 'Tech Enthusiast', 'Future Software Engineer'];
let roleIndex = 0;
function typeRole() {
  const current = roles[roleIndex];
  let charIndex = 0;
  roleTyping.textContent = '';
  const typing = setInterval(() => {
    roleTyping.textContent += current[charIndex] || '';
    charIndex += 1;
    if (charIndex > current.length) {
      clearInterval(typing);
      roleIndex += 1;
      if (roleIndex < roles.length) setTimeout(typeRole, 470);
    }
  }, 34);
}
setTimeout(typeRole, 1750);

const cursor = document.querySelector('.cursor-glow');
if (window.matchMedia('(pointer:fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  window.addEventListener('pointermove', (event) => {
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add('cursor-on');
  }, { passive: true });
  document.addEventListener('mouseleave', () => cursor.classList.remove('cursor-on'));
}

const musicButton = document.querySelector('#music-player');
const musicDrawer = document.querySelector('#music-drawer');
const musicClose = document.querySelector('.music-close');
const spotifyTarget = document.querySelector('#spotify-embed');
let spotifyController;
let musicRequested = false;
function setMusicDrawer(open) {
  musicDrawer.hidden = !open;
  musicDrawer.classList.toggle('is-open', open);
  musicButton.setAttribute('aria-expanded', open);
  if (open) musicDrawer.querySelector('.music-close').focus();
}
window.onSpotifyIframeApiReady = (SpotifyIframeApi) => {
  SpotifyIframeApi.createController(spotifyTarget, {
    uri: 'spotify:track:4o45PTbi5CVQfgISz0S282',
    width: '100%',
    height: 352
  }, (controller) => {
    spotifyController = controller;
    spotifyTarget.classList.remove('is-loading');
    if (musicRequested) spotifyController.play();
  });
};
musicButton.addEventListener('click', () => {
  musicRequested = true;
  setMusicDrawer(true);
  if (spotifyController) spotifyController.play();
  else spotifyTarget.classList.add('is-loading');
});
musicClose.addEventListener('click', () => setMusicDrawer(false));
document.addEventListener('keydown', (event) => event.key === 'Escape' && !musicDrawer.hidden && setMusicDrawer(false));

document.querySelectorAll('.project-card').forEach((card, index) => {
  const gate = String(index + 1).padStart(2, '0');
  card.setAttribute('data-gate', `JH${gate}`);
});
