// Le canevas est conservé quand le tableau de bord se rafraîchit.
// Si WebGL n'est pas disponible, le SVG présent dans le HTML reste affiché.
let engine, loading, host, station, labels, controls, viewer, canvas;
let unavailable = false;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;

export function syncValley(node, site, translations) {
  host = node;
  station = site;
  labels = translations;
  if (!node) {
    viewer?.close();
    engine?.detach();
    return;
  }
  if (unavailable) return;
  if (engine) return display();
  if (!loading) {
    canvas = document.createElement('canvas');
    let context;
    try {
      context = canvas.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      return fallback();
    }
    if (!context) return fallback();
    // Charger le moteur séparément pour que la connexion soit immédiatement utilisable.
    loading = import('./basin.js')
      .then(({ createBasin }) => {
        engine = createBasin(canvas, context);
        canvas.addEventListener('webglcontextlost', fallback);
        setup();
        if (host) display();
      })
      .catch(fallback);
  }
}
function fallback() {
  unavailable = true;
  engine?.detach();
  engine = null;
  canvas?.remove();
  controls?.remove();
  viewer?.close();
  host?.classList.remove('rendered');
}

function setup() {
  canvas.setAttribute('aria-hidden', 'true');
  controls = document.createElement('aside');
  controls.className = 'scene-tools';
  viewer = document.createElement('dialog');
  viewer.className = 'basin-dialog';
  viewer.setAttribute('aria-labelledby', 'basin-name');
  viewer.innerHTML = `<section class="basin-heading"></section><div class="basin-full"></div><div class="basin-foot"></div>`;
  document.body.append(viewer);
  viewer.addEventListener('close', () => {
    if (host && engine) {
      display();
      controls.querySelector('[data-view=open]').focus({ preventScroll: true });
    }
  });
  // La barre se déplace dans la visionneuse. Écouter séparément son en-tête
  // évite de recevoir deux fois le clic de la barre par propagation.
  for (const panel of [controls, viewer.querySelector('.basin-heading')])
    panel.addEventListener('click', (e) => {
      switch (e.target.closest('[data-view]')?.dataset.view) {
        case 'open':
          viewer.showModal();
          display();
          viewer.querySelector('[data-view=close]').focus({ preventScroll: true });
          break;
        case 'close':
          viewer.close();
          break;
        case 'pause':
          paused = !paused;
          engine.pause(paused);
          buttons();
          controls.querySelector('[data-view=pause]').focus({ preventScroll: true });
          break;
        case 'reset':
          engine.reset();
          break;
        case 'zoomIn':
          engine.zoom(1.14);
          break;
        case 'zoomOut':
          engine.zoom(1 / 1.14);
          break;
      }
    });
  viewer.addEventListener('keydown', (event) => {
    const moves = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] };
    if (moves[event.key]) {
      event.preventDefault();
      engine.turn(...moves[event.key]);
    }
  });
  motion.addEventListener('change', () => {
    paused = motion.matches;
    engine?.pause(paused);
    buttons();
  });
}

function control(action, name, label, text = '') {
  return `<button type="button" data-view="${action}" title="${label}" aria-label="${label}">${labels.icon(name, 16)}${text}</button>`;
}
function buttons() {
  const { t } = labels;
  const pause = control(
    'pause',
    paused ? 'Play' : 'Pause',
    paused
      ? t('Lire l’animation', 'Play animation', 'تشغيل الحركة')
      : t('Suspendre l’animation', 'Pause animation', 'إيقاف الحركة مؤقتًا'),
  );
  const html = viewer.open
    ? pause +
      control('zoomOut', 'Minus', 'Zoom −') +
      control('zoomIn', 'Plus', 'Zoom +') +
      control('reset', 'LocateFixed', t('Recentrer', 'Reset view', 'إعادة ضبط العرض'))
    : pause +
      control('open', 'Maximize2', t('Explorer en 3D', 'Explore in 3D', 'استكشف ثلاثي الأبعاد'), '3D');
  if (controls.dataset.content !== html) {
    controls.innerHTML = html;
    controls.dataset.content = html;
  }
}

function display() {
  const { t, h, num, badge, texts } = labels;
  const reading = station?.current;
  const full = viewer.open;
  const container = full ? viewer.querySelector('.basin-full') : host;
  if (full) {
    const name = station ? h(station.name) : 'Oued Sentinel';
    const measures = station
      ? `${num(reading?.level)} cm &nbsp; · &nbsp; ${num(reading?.rain)} mm/h`
      : 'Sousse';
    const heading = viewer.querySelector('.basin-heading');
    const html = `<div><h2 id="basin-name">${name}</h2><small>${measures}</small></div>
      ${badge(station?.risk ?? 'DRILL')}${station?.assessment?.closed ? badge('CLOSED') : ''}
      ${control('close', 'X', texts.close())}`;
    if (heading.dataset.content !== html) {
      const focused = heading.contains(document.activeElement);
      heading.innerHTML = html;
      heading.dataset.content = html;
      if (focused) heading.querySelector('button').focus({ preventScroll: true });
    }
    viewer.querySelector('.basin-foot').textContent = t(
      'Vue illustrative · Faites glisser pour tourner autour du pont.',
      'Illustrative view · Drag to move around the bridge.',
      'مشهد توضيحي · اسحب للدوران حول الجسر.',
    );
  }
  if (canvas.parentNode !== container) {
    canvas.parentElement?.classList.remove('rendered');
    container.append(canvas, controls);
  }
  buttons();
  engine.attach(container, {
    welcome: !station,
    level: station ? (reading?.level ?? 0) : 87,
    storm: ['ALERT', 'CRITICAL'].includes(station?.risk),
    closed: !!station?.assessment?.closed,
    full,
    paused,
  });
  container.classList.add('rendered');
}
