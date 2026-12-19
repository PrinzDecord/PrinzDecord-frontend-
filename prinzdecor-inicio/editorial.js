// Videos de muestra. Cambia estas direcciones por archivos en assets cuando tengas los videos reales.
const editorialVideos = [
  { titulo: 'Una nueva luz', categoria: 'CORTINAS · INSPIRACIÓN', src: 'https://www.pexels.com/download/video/4010512/', fuente: 'https://www.pexels.com/video/a-living-room-with-a-cozy-ambience-4010512/' },
  { titulo: 'Espacios para vivir', categoria: 'INTERIORES · INSPIRACIÓN', src: 'https://www.pexels.com/download/video/27092768/', fuente: 'https://www.pexels.com/video/a-living-room-with-a-couch-and-curtains-27092768/' },
  { titulo: 'Detalles en calma', categoria: 'LUZ NATURAL · INSPIRACIÓN', src: 'https://www.pexels.com/download/video/5644683/', fuente: 'https://www.pexels.com/video/pedestal-shot-of-a-window-with-a-curtain-5644683/' },
  { titulo: 'Luz y textura', categoria: 'CORTINAS · INSPIRACIÓN', src: 'https://www.pexels.com/download/video/36622181/', fuente: 'https://www.pexels.com/video/flowing-sheer-curtains-in-soft-light-36622181/' },
  { titulo: 'Un rincón sereno', categoria: 'INTERIORES · INSPIRACIÓN', src: 'https://www.pexels.com/download/video/5000784/', fuente: 'https://www.pexels.com/video/wind-blowing-on-the-curtain-5000784/' }
];
const editorialReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function createEditorialVideo(item, index, options = {}) {
  const article = document.createElement('article');
  article.className = 'project-card reveal';
  if (options.manual) article.classList.add('feature-manual');
  article.style.setProperty('--reveal-delay', `${index * 100}ms`);
  article.innerHTML = `<div class="project-video-frame"><video muted loop playsinline preload="none" aria-label="Video de muestra: ${item.titulo}"><source src="${item.src}" type="video/mp4"></video><button class="video-toggle" type="button" aria-label="Reproducir video de muestra: ${item.titulo}">▶</button><span class="video-sample">VIDEO DE MUESTRA</span><a class="video-fallback" href="${item.fuente}" target="_blank" rel="noopener noreferrer">Ver video en Pexels ↗</a></div><div class="project-card-meta"><span>${item.categoria}</span><span>0${index + 1}</span></div><h3>${item.titulo}</h3>`;
  if (options.manual) {
    const video = article.querySelector('video');
    video.poster = 'assets/inicio.png';
    video.preload = 'metadata';
  }
  setupEditorialVideo(article, options);
  return article;
}
function setupEditorialVideo(container, options = {}) {
  const video = container.querySelector('video');
  const button = container.querySelector('.video-toggle');
  let manualPause = false;
  const setButton = () => { const playing = !video.paused; container.classList.toggle('is-playing', playing); button.textContent = playing ? 'Ⅱ' : '▶'; button.setAttribute('aria-label', `${playing ? 'Pausar' : 'Reproducir'} video de muestra`); };
  video.addEventListener('play', setButton);
  video.addEventListener('pause', setButton);
  video.addEventListener('error', () => container.classList.add('video-error'));
  video.querySelector('source')?.addEventListener('error', () => container.classList.add('video-error'));
  button.addEventListener('click', () => { if (video.paused) { manualPause = false; video.play().catch(() => container.classList.add('video-error')); } else { manualPause = true; video.pause(); } });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting && !options.manual && !manualPause && !editorialReducedMotion.matches) video.play().catch(() => {}); else if (!entry.isIntersecting) video.pause(); }), { threshold: .35 });
    observer.observe(video);
  }
}
document.querySelectorAll('[data-project-videos]').forEach(grid => editorialVideos.forEach((item, index) => grid.append(createEditorialVideo(item, index))));
const feature = document.querySelector('[data-feature-video]');
if (feature) {
  let currentFeature = 0;
  const title = document.querySelector('[data-feature-title]');
  const number = document.querySelector('[data-feature-number]');
  function showFeature(index) {
    currentFeature = (index + editorialVideos.length) % editorialVideos.length;
    const card = createEditorialVideo(editorialVideos[currentFeature], currentFeature, { manual: true });
    card.classList.add('revealed');
    feature.replaceChildren(card);
    title.textContent = editorialVideos[currentFeature].titulo;
    number.textContent = `${String(currentFeature + 1).padStart(2, '0')} / ${String(editorialVideos.length).padStart(2, '0')}`;
  }
  document.querySelector('[data-feature-prev]').addEventListener('click', () => showFeature(currentFeature - 1));
  document.querySelector('[data-feature-next]').addEventListener('click', () => showFeature(currentFeature + 1));
  showFeature(0);
}
const reveals = document.querySelectorAll('.reveal');
if (!editorialReducedMotion.matches && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('reveal-ready');
  const observer = new IntersectionObserver((entries, obs) => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('revealed'); obs.unobserve(entry.target); } }), { threshold: .08 });
  reveals.forEach(element => observer.observe(element));
} else reveals.forEach(element => element.classList.add('revealed'));
