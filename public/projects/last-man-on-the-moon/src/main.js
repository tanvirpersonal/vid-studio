(() => {
  const DURATION = 90;
  const scenes = [
    { start: 0, end: 15 },
    { start: 15, end: 32 },
    { start: 32, end: 48 },
    { start: 48, end: 68 },
    { start: 68, end: 90 }
  ];
  const film = document.getElementById('film');
  const sceneEls = [...document.querySelectorAll('.scene')];
  const timecode = document.getElementById('timecode');
  const progress = document.getElementById('progress');
  const playToggle = document.getElementById('playToggle');
  const openingTitle = document.getElementById('openingTitle');
  const fireflies = document.getElementById('fireflies');
  let elapsed = 0;
  let playing = true;
  let last = performance.now();
  let raf = 0;

  function makeFireflies() {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 34; i++) {
      const dot = document.createElement('i');
      dot.className = 'firefly';
      const seed = (i * 37 + 13) % 101;
      dot.style.left = (30 + seed % 45) + '%';
      dot.style.top = (48 + (seed * 7) % 42) + '%';
      dot.style.setProperty('--dur', (4 + (seed % 5)) + 's');
      dot.style.setProperty('--delay', (-(seed % 8)) + 's');
      dot.style.setProperty('--drift', (((seed % 31) - 15) * 5) + 'px');
      fragment.appendChild(dot);
    }
    fireflies.appendChild(fragment);
  }

  function formatTime(seconds) {
    const s = Math.floor(seconds);
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function render() {
    const activeIndex = scenes.findIndex((scene, i) => elapsed >= scene.start && (elapsed < scene.end || i === scenes.length - 1));
    sceneEls.forEach((scene, i) => scene.classList.toggle('active', i === activeIndex));
    timecode.textContent = formatTime(elapsed) + ' / 01:30';
    progress.style.width = (elapsed / DURATION * 100) + '%';
    playToggle.textContent = playing ? 'Ⅱ' : '▶';
    if (elapsed > 2) openingTitle.classList.add('hide');
    if (elapsed >= DURATION) { elapsed = 0; playing = false; }
  }

  function tick(now) {
    const delta = Math.min((now - last) / 1000, .05);
    last = now;
    if (playing && !document.hidden) elapsed = Math.min(DURATION, elapsed + delta);
    render();
    raf = requestAnimationFrame(tick);
  }

  function toggle() { playing = !playing; last = performance.now(); render(); }
  function restart() { elapsed = 0; playing = true; last = performance.now(); render(); }
  playToggle.addEventListener('click', event => { event.stopPropagation(); toggle(); });
  film.addEventListener('click', event => { if (event.target !== playToggle) toggle(); });
  window.addEventListener('keydown', event => {
    if (event.code === 'Space') { event.preventDefault(); toggle(); }
    if (event.key.toLowerCase() === 'r') restart();
  });
  document.addEventListener('visibilitychange', () => { last = performance.now(); });
  makeFireflies();
  render();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(tick);
})();
