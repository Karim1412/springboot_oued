import { syncValley } from './view.js';
import { landscape, point } from './terrain.js';
import { valley } from './valley.js';
import {
  LayoutDashboard,
  RadioTower,
  Users,
  MapPin,
  Bell,
  Plus,
  Minus,
  LocateFixed,
  Maximize2,
  Minimize2,
  Layers,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  CheckCheck,
  X,
  Check,
  Flag,
  TriangleAlert,
  Waves,
  CloudRain,
  LifeBuoy,
  Pause,
  Play,
  Siren,
  Navigation,
  Eye,
  EyeOff,
  Globe,
  LogOut,
  Settings2,
  Server,
  LockKeyhole,
  Ambulance,
  Search,
  ChartSpline,
  SlidersHorizontal,
  Route,
  Construction,
  RefreshCw,
  Info,
} from 'lucide';
const icons = {
  LayoutDashboard,
  RadioTower,
  Users,
  MapPin,
  Bell,
  Plus,
  Minus,
  LocateFixed,
  Maximize2,
  Minimize2,
  Layers,
  ChevronRight,
  ChevronDown,
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  CheckCheck,
  X,
  Check,
  Flag,
  TriangleAlert,
  Waves,
  CloudRain,
  LifeBuoy,
  Pause,
  Play,
  Siren,
  Navigation,
  Eye,
  EyeOff,
  Globe,
  LogOut,
  Settings2,
  Server,
  LockKeyhole,
  Ambulance,
  Search,
  ChartSpline,
  SlidersHorizontal,
  Route,
  Construction,
  RefreshCw,
  Info,
};
const $ = (s) => document.querySelector(s),
  app = $('#app'),
  modal = $('#modal');
function icon(name, size = 18) {
  return `<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${icons[
    name
  ]
    .map(
      ([tag, props]) =>
        `<${tag} ${Object.entries(props)
          .map(([k, v]) => `${k}="${v}"`)
          .join(' ')}/>`,
    )
    .join('')}</svg>`;
}
const h = (str) =>
  String(str ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
let lang = localStorage.lang || 'fr';
const t = (fr, en, ar) => (lang === 'ar' ? ar : lang === 'en' ? en : fr);
const labels = {
  ADMIN: ['Administrateur', 'Administrator', 'المشرف'],
  PROTECTION: ['Protection civile', 'Civil Protection', 'الحماية المدنية'],
  TRAVELER: ['Voyageur', 'Traveler', 'مسافر'],
  HOME: ['Vue d’ensemble', 'Overview', 'نظرة عامة'],
  SITES: ['Stations', 'Stations', 'المحطات'],
  CASES: ['Interventions', 'Rescues', 'التدخلات'],
  REPORTS: ['Signalements', 'Reports', 'البلاغات'],
  MEMBERS: ['Utilisateurs', 'Users', 'المستخدمون'],
  SYSTEM: ['Système', 'System', 'النظام'],
  ALERTS: ['Notifications', 'Notifications', 'الإشعارات'],
  NORMAL: ['Normal', 'Normal', 'عادي'],
  WATCH: ['Vigilance', 'Watch', 'يقظة'],
  ALERT: ['Alerte', 'High', 'إنذار'],
  CRITICAL: ['Critique', 'Critical', 'حرج'],
  UNKNOWN: ['En attente', 'Pending', 'في الانتظار'],
  CLOSED: ['Passage fermé', 'Crossing closed', 'المعبر مغلق'],
  REOPENED: ['Passage rouvert', 'Crossing reopened', 'أعيد فتح المعبر'],
  REPORT: ['Nouveau signalement', 'New report', 'بلاغ جديد'],
  VERIFIED: ['Signalement confirmé', 'Report verified', 'تم تأكيد البلاغ'],
  BULLETIN: ['Danger confirmé', 'Hazard confirmed', 'خطر مؤكد'],
  DISMISSED: ['Signalement classé', 'Report dismissed', 'تم حفظ البلاغ'],
  PENDING: ['À vérifier', 'To review', 'للمراجعة'],
  WATER: ['Eau sur la chaussée', 'Flooded road', 'مياه على الطريق'],
  BLOCKED: ['Route bloquée', 'Road blocked', 'طريق مغلق'],
  DAMAGE: ['Ouvrage endommagé', 'Structural damage', 'ضرر في المنشأة'],
  OTHER: ['Autre danger', 'Other hazard', 'خطر آخر'],
  REQUESTED: ['SOS reçu', 'SOS received', 'تم استلام النداء'],
  EN_ROUTE: ['Équipe en route', 'Team en route', 'الفريق في الطريق'],
  ON_SITE: ['Sur place', 'On scene', 'في الموقع'],
  RESOLVED: ['Intervention terminée', 'Rescue completed', 'انتهى التدخل'],
  CANCELLED: ['SOS annulé', 'SOS cancelled', 'تم إلغاء النداء'],
  DRILL: ['Simulation', 'Exercise', 'محاكاة'],
  MARKAZ: ['Capteur Markaz', 'Markaz sensor', 'مستشعر مركز'],
};
const L = (k) => (labels[k] ? t(...labels[k]) : h(k));
const risks = ['NORMAL', 'WATCH', 'ALERT', 'CRITICAL'];
const badge = (k, extra = '') => `<span class="badge ${k} ${extra}"><i></i>${L(k)}</span>`;
const brand = () =>
  `<div class="brand" dir="ltr"><img src="/assets/sentinel.svg" alt="" width="41" height="41">Oued <span>Sentinel</span></div>`;
const languages = () =>
  `<label class="lang">${icon('Globe', 17)}<select aria-label="Language" id="language">${[
    ['fr', 'FR'],
    ['en', 'EN'],
    ['ar', 'عربي'],
  ]
    .map(([k, v]) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${v}</option>`)
    .join('')}</select>${icon('ChevronDown', 13)}</label>`;
const button = (action, label, symbol = '', style = 'main', attrs = '') =>
  `<button type="button" data-act="${action}" class="btn ${style}" ${attrs}>${symbol ? icon(symbol, 17) : ''}${label}</button>`;
const tool = (act, symbol, label, style = '') =>
  `<button type="button" class="tool ${style}" title="${label}" aria-label="${label}" data-act="${act}">${icon(symbol, 18)}</button>`;
const texts = {
  simulation: () =>
    t(
      'Exercice uniquement. Aucun secours réel ne sera contacté.',
      'Training only. No real emergency services will be contacted.',
      'تمرين فقط. لن يتم الاتصال بخدمات الطوارئ الفعلية.',
    ),
  site: () => t('Station de référence', 'Reference station', 'المحطة المرجعية'),
  name: () => t('Nom complet', 'Full name', 'الاسم الكامل'),
  save: () => t('Enregistrer', 'Save', 'حفظ'),
  close: () => t('Fermer', 'Close', 'أغلق'),
  level: () => t('Niveau d’eau', 'Water level', 'منسوب المياه'),
  rain: () => t('Pluie', 'Rain', 'الأمطار'),
  forecast: () => t('Prévision 30 min', '30 min forecast', 'توقع 30 دق'),
  all: () => t('Tout voir', 'View all', 'عرض الكل'),
  report: () => t('Signaler un danger', 'Report a hazard', 'أبلغ عن خطر'),
};
const field = (name, caption, type = 'text', attrs = '', content = '') =>
  `<label class="field"><span>${caption}</span>${content || `<input type="${type}" name="${name}" ${attrs}>`}</label>`;
const email = () =>
  field(
    'email',
    t('Adresse e-mail', 'Email address', 'البريد الإلكتروني'),
    'email',
    'required autocomplete="email"',
  );
const fmt = (at, day = false) =>
  at
    ? new Date(at).toLocaleString(t('fr-FR', 'en-GB', 'ar-TN'), {
        timeZone: 'Africa/Tunis',
        ...(day ? { day: '2-digit', month: 'short' } : {}),
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
    : '—';
const num = (n) =>
  n == null ? '—' : n.toLocaleString(t('fr-FR', 'en-GB', 'ar-TN'), { maximumFractionDigits: 1 });
const apiPaths = {
  exercises: 'monitoring-service/exercises',
  stations: 'station-service/stations',
  samples: 'monitoring-service/samples',
  forecasts: 'prediction-service/forecasts',
  incidents: 'incident-service/incidents',
  reports: 'incident-service/reports',
  cases: 'rescue-service/sos',
  teams: 'rescue-service/teams',
  alerts: 'notification-service/notifications',
  users: 'auth-service/auth/users',
  system: 'ops/state',
};
const api = (name, method, body, suffix = '') => request(apiPaths[name] + suffix, method, body);
let auth = JSON.parse(sessionStorage.oued || 'null'),
  page = 'HOME',
  register = false,
  focus = 'HAM',
  data = {},
  busy = false,
  prev = '',
  fail = '',
  mapScale = 1,
  dx = 0,
  dy = 0,
  expanded = false,
  showLabels = true,
  filter = 'ALL',
  search = '',
  lastUpdated = null,
  timer,
  rainView = false;
const isAdmin = () => auth?.user.role === 'ADMIN',
  isOfficer = () => auth?.user.role === 'PROTECTION',
  isTraveler = () => auth?.user.role === 'TRAVELER';
function exit() {
  auth = null;
  sessionStorage.removeItem('oued');
  data = {};
  prev = '';
  page = 'HOME';
  fail = '';
  modal.close();
  expanded = false;
  render();
}
async function request(path, method = 'GET', body) {
  const session = auth;
  const r = await fetch('/' + path, {
    method,
    headers: { ...(auth ? { Authorization: 'Bearer ' + auth.token } : {}), 'Content-Type': 'application/json' },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(13000),
  });
  if (!r.ok) {
    if (r.status === 401 && session && session === auth) exit();
    const detail = await r.json().catch(() => null);
    throw new Error(
      {
        401: t(
          'Session expirée ou identifiants incorrects.',
          'Session expired or invalid login.',
          'انتهت الجلسة أو بيانات غير صحيحة.',
        ),
        403: t('Accès refusé.', 'Access denied.', 'دخول مرفوض.'),
        409: t(
          'Conflit de données. Vérifiez les demandes actives et les informations saisies.',
          'Conflict. Check active requests and submitted data.',
          'تعارض. تحقق من الطلبات النشطة والبيانات.',
        ),
      }[r.status] ||
        detail?.message ||
        t('Service indisponible.', 'Service unavailable.', 'الخدمة غير متاحة.'),
    );
  }
  const raw = await r.text();
  return raw ? JSON.parse(raw) : null;
}
function toast(msg) {
  $('#toast').textContent = msg;
  $('#toast').classList.add('show');
  clearTimeout(timer);
  timer = setTimeout(() => $('#toast').classList.remove('show'), 3700);
}
// Un changement de session ou une actualisation explicite invalide toute réponse plus ancienne.
// Une panne de la boîte de réception ne doit pas bloquer la saisie d’un SOS.
async function refresh(force = false) {
  if (!auth || (busy && !force)) return;
  const stamp = ++refresh.tick,
    session = auth;
  busy = true;
  const keys = [
    'stations',
    'samples',
    'forecasts',
    'incidents',
    'alerts',
    ...(isAdmin() ? ['users', 'exercises'] : ['reports', 'cases']),
    ...(isOfficer() ? ['teams'] : []),
    ...(isAdmin() && page === 'SYSTEM' ? ['system'] : []),
  ];
  try {
    const faults = [];
    const entries = await Promise.all(
      keys.map(async (k) => {
        try {
          return [k, await api(k)];
        } catch (err) {
          if (k === 'stations') throw err;
          faults.push(k);
          return [k, k === 'system' ? null : []];
        }
      }),
    );
    if (session !== auth || stamp !== refresh.tick) return;
    const snapshot = JSON.stringify(entries);
    const changed = snapshot !== prev || fail;
    data = Object.fromEntries(entries);
    fail = faults.length
      ? t('Données indisponibles', 'Unavailable data', 'بيانات غير متوفرة') + ' · ' + faults.join(', ')
      : '';
    prev = snapshot;
    if (!fail) lastUpdated = new Date();
    if (changed || force || fail || (sites().some((a) => a.stale) && !document.querySelector('.stale'))) render();
  } catch (err) {
    if (session === auth) {
      fail = err.message;
      render();
    }
  } finally {
    if (refresh.tick === stamp) busy = false;
  }
}
refresh.tick = 0;
const nameOf = (code) => h(data.stations?.find((s) => s.code === code)?.name || code);
// Une analyse est valable uniquement pour le relevé visible, identifié par son numéro de séquence.
function sites() {
  return (data.stations || []).map((s) => {
    const readings = data.samples.filter((v) => v.code === s.code),
      current = readings[0],
      assessment = data.incidents.find((v) => v.code === s.code),
      f = data.forecasts.find((v) => v.code === s.code);
    const stale = current?.source === 'MARKAZ' && Date.now() - Date.parse(current.at) > 90000;
    const pending = current?.id !== assessment?.sample;
    return {
      ...s,
      readings,
      current,
      assessment,
      forecast: f,
      stale,
      pending,
      risk: !stale && !pending && assessment ? assessment.risk : 'UNKNOWN',
    };
  });
}
const currentSite = () => sites().find((s) => s.code === focus) || sites()[0];
function login() {
  return `<main class="login"><section class="welcome"><div class="head">${brand()}${badge('DRILL')}</div>
 <div class="intro"><div class="eyebrow">${icon('MapPin', 16)} Sousse &nbsp;·&nbsp; ${t('Tunisie', 'Tunisia', 'تونس')}</div><h1>${t('Surveiller les oueds.<br>Protéger les voyageurs.', 'Monitor the wadis.<br>Protect travelers.', 'مراقبة الأودية.<br>حماية المسافرين.')}</h1>
 <p>${t('Suivez la montée des eaux, signalez un danger et coordonnez les interventions sur un même territoire.', 'Track rising water, report hazards and coordinate local response teams.', 'تابع ارتفاع المياه وأبلغ عن المخاطر ونسّق تدخلات فرق الحماية المدنية.')}</p></div>
 <div class="scene"><div class="landscape">${valley('login')}</div></div></section>
 <section class="signin"><div class="head"><div class="mobileBrand">${brand()}</div>${languages()}</div><form id="authForm" class="stack">
 <div><h2>${register ? t('Créer un compte', 'Create account', 'إنشاء حساب') : t('Se connecter', 'Sign in', 'تسجيل الدخول')}</h2><p>${register ? t('Inscription à l’espace voyageur.', 'Register as a traveler.', 'سجّل كمسافر.') : t('Accédez à votre espace Oued Sentinel.', 'Open your Oued Sentinel workspace.', 'ادخل إلى فضائك في واد سنتينل.')}</p></div>
 ${register ? field('name', texts.name(), 'text', 'required maxlength="70" autocomplete="name"') : ''}
 ${email()}${field('password', t('Mot de passe', 'Password', 'كلمة المرور'), '', '', '<div class="pass"><input type="password" autocomplete="' + (register ? 'new' : 'current') + '-password" name="password" required minlength="8" maxlength="64">' + tool('peek', 'Eye', t('Afficher', 'Show', 'إظهار')) + '</div>')}
 ${register ? `<div class="hint">${t('8 caractères minimum.', 'At least 8 characters.', '8 أحرف على الأقل.')}</div>` : ''}
 <div class="error" role="alert"></div><button type="submit" class="btn main wide">${register ? t('Créer mon compte', 'Create account', 'تسجيل') : t('Connexion', 'Sign in', 'دخول')} ${icon('ArrowRight')}</button>
 <center>${button('register', register ? t('Retour à la connexion', 'Back to sign in', 'تسجيل الدخول') : t('Créer un compte', 'Create account', 'إنشاء حساب'), '', 'link')}</center></form><div class="disclaimer">${icon('Info', 16)} ${texts.simulation()}</div></section></main>`;
}
const navigation = () => [
  ['HOME', 'LayoutDashboard'],
  ['SITES', 'RadioTower'],
  ...(isAdmin()
    ? [
        ['MEMBERS', 'Users'],
        ['SYSTEM', 'Server'],
      ]
    : [
        ['REPORTS', 'Flag'],
        ['CASES', 'LifeBuoy'],
      ]),
];
const mapBase = landscape();
const empty = (msg) => `<div class="empty">${icon('CheckCheck', 26)}${msg}</div>`;
const currentCalls = () => data.cases?.filter((c) => !c.ended) || [];
// Navigation par rôle. Le serveur applique indépendamment les autorisations.
function header() {
  let n = data.alerts?.filter((x) => !x.seen).length || 0;
  let user = auth.user;
  return `<header><div class="wrap top">${brand()}<nav>${navigation()
    .map(([p, i]) =>
      button(
        'page:' + p,
        L(p) +
          (p === 'CASES' && currentCalls().length ? '<b class="count">' + currentCalls().length + '</b>' : ''),
        i,
        page === p ? 'tab active' : 'tab',
      ),
    )
    .join(
      '',
    )}</nav><div class="account">${languages()}<button class="tool bell" data-act="page:ALERTS" aria-label="${L('ALERTS')}">${icon('Bell', 21)}${n ? ' <b>' + n + '</b>' : ''}</button>
 <button class="person" data-act="profile"><b class="avatar">${h(
   user.name
     .split(/\s+/)
     .slice(0, 2)
     .map((s) => s[0])
     .join('')
     .toUpperCase(),
 )}</b><div>${h(user.name)}<small>${L(user.role)}</small></div>${icon('ChevronDown', 14)}</button></div></div></header>`;
}
function title() {
  const h1 =
    page === 'HOME'
      ? isTraveler()
        ? t('Mes passages', 'My crossings', 'معابري')
        : isOfficer()
          ? t('Centre d’intervention', 'Response center', 'مركز التدخل')
          : t('Centre de veille', 'Monitoring center', 'مركز المراقبة')
      : L(page);
  return `<div class="title"><div><div class="flex"><h1>${h1}</h1>${badge('DRILL')}</div><div class="sub">${icon('MapPin', 15)} ${t('Gouvernorat de Sousse', 'Sousse Governorate', 'ولاية سوسة')} <span>·</span> <span id="date"></span></div></div><div class="actions">
 <span class="live ${fail ? 'lost' : ''}"><i></i>${fail ? t('Hors ligne', 'Offline', 'غير متصل') : t('Connecté', 'Connected', 'متصل')} <time id="clock"></time></span>
 ${page === 'ALERTS' ? button('seen', t('Tout marquer comme lu', 'Mark all read', 'قراءة الكل'), 'CheckCheck', 'outline') : isAdmin() ? (page === 'SITES' ? button('newSite', t('Ajouter une station', 'Add station', 'إضافة محطة'), 'Plus') : page === 'SYSTEM' || page === 'MEMBERS' ? button('refresh', t('Actualiser', 'Refresh', 'تحديث'), 'RefreshCw', 'outline') : button('drill', t('Simuler une crue', 'Simulate flood', 'محاكاة فيضان'), 'CloudRain')) : isTraveler() ? button('report', texts.report(), 'Flag', 'outline') + button('sos', currentCalls().length ? t('Mon SOS', 'My SOS', 'ندائي') : t('SOS d’urgence', 'Emergency SOS', 'استغاثة'), 'Siren', 'danger') : page === 'CASES' ? button('page:HOME', L('HOME'), 'MapPin', 'outline') : button('page:CASES', L('CASES'), 'Ambulance')}
 </div></div>`;
}
function metrics(s) {
  const watch = s.filter((x) => x.risk === 'WATCH').length;
  const closed = s.filter((x) => x.assessment?.closed).length;
  const has = s.filter((x) => x.current && !x.stale);
  const total = has.filter((x) => x.current.rain != null);
  const avg = total.length ? total.reduce((v, x) => v + x.current.rain, 0) / total.length : null;
  const metrics = [
    [
      t('Stations suivies', 'Stations online', 'محطات مراقبة'),
      has.length,
      '/ ' + s.length,
      'RadioTower',
      'green',
      'ALL',
    ],
    [t('Sous vigilance', 'Under watch', 'تحت المراقبة'), watch, '', 'TriangleAlert', 'yellow', 'WATCH'],
    [t('Passages fermés', 'Closed crossings', 'معابر مغلقة'), closed, '', 'Construction', 'red', 'CLOSED'],
    isAdmin()
      ? [t('Pluie moyenne', 'Average rainfall', 'معدل الأمطار'), num(avg), 'mm/h', 'CloudRain', 'blue', 'RAIN']
      : [t('SOS en cours', 'Active SOS', 'نداءات جارية'), currentCalls().length, '', 'LifeBuoy', 'blue', 'CASES'],
  ];
  const sequence = (data.exercises || [])
    .map(
      (x) =>
        `<div class="row card playback">${icon('CloudRain', 20)}<b>${nameOf(x.code)}</b><progress max="${x.total}" value="${x.step}"></progress>${x.step} / ${x.total} ${button('stopWave:' + x.code, t('Arrêter', 'Stop', 'توقف'), 'X', 'small outline')}</div>`,
    )
    .join('');
  return `${sequence}<div class="metrics">${metrics.map(([title, v, unit, sym, style, act]) => `<button class="card metric ${style}" data-act="filter:${act}"><span class="tile">${icon(sym, 24)}</span><span>${title}<span class="num"><strong>${v}</strong> <small>${unit}</small></span></span>${icon('ArrowUpRight', 16)}</button>`).join('')}</div>
 ${s
   .filter((x) => ['ALERT', 'CRITICAL'].includes(x.risk) || x.stale || x.assessment?.closed)
   .map(
     (x) =>
       `<button data-act="detail:${x.code}" class="banner ${x.stale ? 'stale' : ''}">${icon('TriangleAlert')} ${h(x.name)} · ${x.stale ? t('Mesure périmée', 'Stale reading', 'بيانات قديمة') : L(x.risk)} ${x.assessment?.closed ? ' · ' + L('CLOSED') : ''}${icon('ChevronRight')}</button>`,
   )
   .join('')}`;
}
function vehicle(s) {
  return currentCalls()
    .filter((c) => c.team)
    .map((c) => {
      let unit = data.teams?.find((v) => v.name === c.team),
        station = s.find((a) => a.code === c.code);
      if (!unit || !station) return '';
      const [x, y] = point(unit.lon, unit.lat),
        [a, b] = point(station.lon, station.lat);
      return `<svg class="geo" viewBox="0 0 1000 505" preserveAspectRatio="none"><path d="M${x} ${y} L${a} ${b}" fill="none" stroke="#065fb3" stroke-dasharray="8 5" stroke-width="4"/></svg><button data-act="page:CASES" title="${h(unit.name)}" class="van ${c.state}" style="--x:${x / 10}%;--y:${y / 5.05}%;left:${a / 10}%;top:${b / 5.05}%">${icon('Ambulance', 20)}</button>`;
    })
    .join('');
}

function map(s) {
  return `<section class="card map ${expanded ? 'full' : ''}"><div class="row bar"><h2>${t('Carte de vigilance', 'Flood watch map', 'خريطة اليقظة')}</h2>
 <div class="flex compact">${button('layers', t('Libellés', 'Labels', 'التسميات'), 'Layers', showLabels ? 'soft small' : 'small outline')}${tool('expand', expanded ? 'Minimize2' : 'Maximize2', t('Plein écran', 'Fullscreen', 'ملء الشاشة'))}</div></div>
 <div class="viewport" dir="ltr"><div class="plane">${mapBase}
 ${s
   .map((v) => {
     const [x, y] = point(v.lon, v.lat);
     return `<button data-act="focus:${v.code}" aria-label="${h(v.name)}" style="left:${x / 10}%;top:${y / 5.05}%" class="pin ${v.risk} ${v.code === focus ? 'picked' : ''}"><b>${icon(v.assessment?.closed ? 'Construction' : 'Waves', v.code === focus ? 22 : 16)}</b>${showLabels || focus === v.code ? `<span>${h(v.name)}${focus === v.code ? ' <em>' + num(v.current?.level) + ' cm</em>' : ''}</span>` : ''}</button>`;
   })
   .join('')}
 ${vehicle(s)}</div>
 <div class="zoom">${tool('plus', 'Plus', 'Zoom +')}${tool('minus', 'Minus', 'Zoom −')}${tool('reset', 'LocateFixed', t('Recentrer', 'Reset map', 'توسيط'))}</div><div class="north">N${icon('Navigation', 18)}</div>
 <div class="mapnote">${t('Carte schématique · Sites fictifs', 'Schematic map · Fictional sites', 'خريطة توضيحية · مواقع افتراضية')}</div>
 </div>
 <div class="legend">${risks.map((k) => `<span class="${k}"><i></i>${L(k)}</span>`).join('')}</div></section>`;
}
function chart(s) {
  const rows = s.readings
    .slice()
    .reverse()
    .filter((m) => m.source === s.current?.source && (!rainView || m.rain != null));
  if (!rows.length) return empty(t('Aucun relevé', 'No readings', 'لا قياسات'));
  const vals = rows.map((v) => (rainView ? v.rain : v.level));
  const lo = Math.min(...vals),
    hi = Math.max(...vals),
    span = Math.max(hi - lo, 10),
    max = hi + span * 0.1,
    min = lo - span * 0.16;
  const xy = vals.map((n, i) => [
    3 + (334 * i) / Math.max(1, vals.length - 1),
    5 + (68 * (max - n)) / (max - min),
  ]);
  let d = `M${xy[0].join(' ')}`;
  xy.slice(1).forEach(([x, y], i) => {
    const mid = (x + xy[i][0]) / 2;
    d += ` C${mid} ${xy[i][1]} ${mid} ${y} ${x} ${y}`;
  });
  const last = xy.at(-1),
    u = rainView ? 'mm/h' : 'cm';
  return `<div class="chart" dir="ltr"><svg viewBox="0 0 344 82" preserveAspectRatio="none"><defs><linearGradient id="flood" x2="0" y2="1"><stop stop-color="#0bb29e" stop-opacity=".29"/><stop offset="1" stop-color="#12bfa2" stop-opacity=".01"/></linearGradient></defs>
 ${[10, 42, 74].map((y) => `<path d="M0 ${y}H344" stroke="#dfe8e7" stroke-dasharray="3 4"/>`).join('')}
 <path d="${d} L${last[0]} 81H3Z" fill="url(#flood)"/><path d="${d}" fill="none" stroke="#079c8c" stroke-width="2.6"/>
 ${xy.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === xy.length - 1 ? 4.8 : 3.4}" stroke="white" stroke-width="1.8" fill="#008f82" class="${i === xy.length - 1 ? 'now' : 'pt'}"><title>${fmt(rows[i].at, true)} · ${num(vals[i])} ${u}</title></circle>`).join('')}</svg>
 <div class="ticks">${[...new Set([0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (rows.length - 1))))].map((i) => `<span>${fmt(rows[i].at)}</span>`).join('')}</div></div>`;
}
function panel(s) {
  const v = s.current,
    n = rainView ? v?.rain : v?.level,
    m = rainView ? s.readings[1]?.rain : s.readings[1]?.level;
  const unit = rainView ? 'mm/h' : 'cm',
    delta = m != null && n != null && v.source === s.readings[1]?.source ? n - m : null;
  return `<section class="card panel"><div class="vista"><div class="landscape">${valley('wv', v?.level ?? 0, ['ALERT', 'CRITICAL'].includes(s.risk))}</div><div>${badge(s.risk)}</div></div>
 <div class="details"><div class="row"><div><h2>${h(s.name)}</h2><div class="sub">${icon('MapPin', 14)}${h(s.town)} · ${L(v?.source || 'UNKNOWN')}</div></div>${tool('detail:' + s.code, 'ArrowUpRight', t('Fiche station', 'Station details', 'المحطة'), 'outline')}</div>
 <div class="row level"><div><small>${rainView ? texts.rain() : texts.level()}</small><strong>${num(n)} <small>${unit}</small>${delta != null ? `<em class="${delta > 0 ? 'up' : ''}">${icon(delta > 0 ? 'ArrowUpRight' : 'ArrowDownRight', 14)}${delta > 0 ? '+' : ''}${num(delta)}</em>` : ''}</strong></div>
 <div class="switch">${tool('level', 'Waves', texts.level(), rainView ? '' : 'on')}${tool('rain', 'CloudRain', texts.rain(), rainView ? 'on' : '')}</div></div>
 ${chart(s)}<div class="weather"><div>${icon('CloudRain', 23)}<div><small>${texts.rain()}</small><b>${num(v?.rain)} mm/h</b></div></div>
 <div title="${t('Intensité moyenne simulée sur les 30 prochaines minutes', 'Simulated mean over the next 30 minutes', 'متوسط متوقع خلال 30 دقيقة')}">${icon('ChartSpline', 22)}<div><small>${texts.forecast()}</small><b>${num(s.forecast?.sample === v?.id ? s.forecast?.nextRain : null)} mm/h</b></div></div></div></div></section>`;
}
const heading = (title, act) =>
  `<div class="row bar"><h2>${title}</h2>${act ? button('page:' + act, texts.all(), 'ChevronRight', 'link reverse') : ''}</div>`;
function stationList(s, full = false) {
  const list = s.filter(
    (a) =>
      !full ||
      ((filter === 'ALL' ||
        a.risk === filter ||
        (filter === 'CLOSED' && a.assessment?.closed) ||
        (filter === 'RAIN' && a.current?.rain != null)) &&
        [a.name, a.town, a.code].some((v) => v.toLowerCase().includes(search.toLowerCase()))),
  );
  return `<section class="card list">${full ? '' : heading(t('État des stations', 'Station status', 'حالة المحطات'), 'SITES')}
 <div class="tableWrap"><table><thead><tr>${[t('Station', 'Station', 'محطة'), texts.level(), texts.rain(), t('Niveau de risque', 'Risk level', 'المخاطر'), t('Dernier relevé', 'Last reading', 'آخر قياس'), ''].map((a) => `<th>${a}</th>`).join('')}</tr></thead><tbody>
 ${list.map((a) => `<tr data-act="detail:${a.code}"><td><div class="flex compact"><span class="dotbox ${a.risk}">${icon('RadioTower', 18)}</span><div>${h(a.name)}<small>${h(a.town)} · ${a.code}</small></div></div></td><td>${num(a.current?.level)} cm</td><td>${num(a.current?.rain)} mm/h</td><td>${badge(a.risk)} ${a.assessment?.closed ? badge('CLOSED') : ''}</td><td>${fmt(a.current?.at, full)}<small>${L(a.current?.source || 'UNKNOWN')}</small></td><td>${tool('detail:' + a.code, 'ChevronRight', h(a.name))}</td></tr>`).join('')}</tbody></table></div>
 ${list.length ? '' : empty(t('Aucune station correspondante', 'No matching stations', 'لا محطات مطابقة'))}</section>`;
}
function notifications(full = false) {
  const rows = data.alerts.slice(0, full ? 100 : 5);
  return `<section class="card feed">${full ? '' : heading(t('Dernières alertes', 'Latest alerts', 'آخر التنبيهات'), 'ALERTS')}
 ${
   rows
     .map((n) => {
       const k = n.kind === 'RISK' ? n.detail : n.kind;
       const sym = risks.includes(k)
         ? 'Waves'
         : k === 'CLOSED'
           ? 'Construction'
           : k === 'REQUESTED'
             ? 'LifeBuoy'
             : ['EN_ROUTE', 'ON_SITE'].includes(k)
               ? 'Ambulance'
               : k === 'REPORT'
                 ? 'Flag'
                 : 'Bell';
       const msg =
         k === 'NORMAL' ? t('Retour au niveau normal', 'Normal level restored', 'عودة للمستوى العادي') : L(k);
       const detail =
         n.kind === 'RISK'
           ? ''
           : n.kind === 'CLOSED' || n.kind === 'REOPENED'
             ? h(n.detail)
             : /^\d+$/.test(n.detail)
               ? 'SOS #' + h(n.detail)
               : L(n.detail);
       return `<button class="bulletin ${n.seen ? '' : 'unread'}" data-act="notice:${n.id}"><span class="dotbox ${k}">${icon(sym, 18)}</span><div><b>${msg}</b><small>${nameOf(n.code)}${detail ? ' · ' + detail : ''}</small></div><time>${fmt(n.at, full)}</time></button>`;
     })
     .join('') || empty(t('Aucune notification', 'No notifications', 'لا إشعارات'))
 }</section>`;
}
const select = (name, pairs, sel = '', attr = '') =>
  `<select name="${name}" ${attr}>${pairs.map(([key, v]) => `<option value="${h(key)}" ${String(key) === sel ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
const stationField = () =>
  field(
    'code',
    texts.site(),
    '',
    '',
    select(
      'code',
      data.stations.map((s) => [s.code, h(s.name)]),
      focus,
    ),
  );
function reports() {
  return `<div class="gridItems">${
    data.reports
      .map(
        (
          r,
        ) => `<section class="card item"><div class="row">${badge(r.state)}<small>${fmt(r.created, true)}</small></div><h2>${L(r.kind)}</h2><div class="sub">${icon('MapPin', 15)} ${nameOf(r.code)} · #${r.id}</div>
 <p dir="auto">${h(r.note)}</p><div class="buttons">${isOfficer() && r.state === 'PENDING' ? button('verify:' + r.id, t('Confirmer', 'Verify', 'تأكيد'), 'Check') + button('dismiss:' + r.id, t('Classer', 'Dismiss', 'حفظ'), 'X', 'outline') : ''}${button('detail:' + r.code, t('Station', 'Station', 'محطة'), 'MapPin', 'outline')}</div></section>`,
      )
      .join('') || empty(t('Aucun signalement', 'No reports', 'لا بلاغات'))
  }</div>`;
}
function cases() {
  let teams = data.teams || [];
  return `${isOfficer() ? `<div class="units">${teams.map((u) => `<div class="card unit">${icon('Ambulance', 24)}<div><b>${h(u.name)}</b><small>${h(u.base)}</small></div><span class="badge ${u.busy ? 'WATCH' : 'NORMAL'}"><i></i>${u.busy ? t('Mobilisée', 'Busy', 'في مهمة') : t('Disponible', 'Available', 'متاح')}</span></div>`).join('')}</div>` : ''}
 <div class="gridItems">${
   data.cases
     .map(
       (
         c,
       ) => `<section class="card item"><div class="row">${badge(c.state)}<small>SOS #${c.id} · ${fmt(c.created, true)}</small></div><h2>${nameOf(c.code)}</h2><div class="sub">${icon('Users', 15)} ${c.people} ${t('personne(s)', 'people', 'أشخاص')} · ${c.team ? h(c.team) : t('Sans équipe', 'Unassigned', 'غير مسند')}</div>
 <p dir="auto">${h(c.note)}</p><small>${c.lat != null ? 'GPS ' + c.lat.toFixed(5) + ', ' + c.lon.toFixed(5) : t('Localisation par station', 'Station location', 'موقع المحطة')}</small>
 <div class="steps">${['REQUESTED', 'EN_ROUTE', 'ON_SITE', c.state === 'CANCELLED' ? 'CANCELLED' : 'RESOLVED']
   .map((v, i) => {
     const at = [c.created, c.dispatched, c.arrived, c.ended][i];
     return `<div class="${at ? 'done' : ''}"><i></i>${L(v)}<b>${fmt(at)}</b></div>`;
   })
   .join('')}</div>
 <div class="buttons">${isOfficer() && !c.ended ? button('step:' + c.id, { REQUESTED: t('Affecter une unité', 'Assign team', 'إسناد فريق'), EN_ROUTE: t('Confirmer l’arrivée', 'Confirm arrival', 'تأكيد الوصول'), ON_SITE: t('Clôturer', 'Resolve', 'إنهاء') }[c.state], 'Ambulance') : isTraveler() && c.state === 'REQUESTED' ? button('cancel:' + c.id, t('Annuler le SOS', 'Cancel SOS', 'إلغاء النداء'), 'X', 'outline') : ''}${button('show:' + c.code, t('Sur la carte', 'View map', 'الخريطة'), 'MapPin', 'outline')}</div></section>`,
     )
     .join('') || empty(t('Aucun SOS en cours', 'No active SOS', 'لا استغاثة نشطة'))
 }</div>`;
}
function content() {
  const s = sites();
  switch (page) {
    case 'HOME':
      return (
        metrics(s) +
        `<div class="columns">${map(s)}${panel(currentSite())}${stationList(s)}${notifications()}</div>`
      );
    case 'REPORTS':
      return reports();
    case 'CASES':
      return cases();
    case 'ALERTS':
      return notifications(true);
    case 'SITES':
      return `<div class="filters">${icon('Search')}<input id="search" placeholder="${t('Rechercher une station', 'Search stations', 'اسم المحطة')}" value="${h(search)}">${select('risk', [['ALL', t('Tous les niveaux', 'All levels', 'كل المستويات')], ...[...risks, 'CLOSED'].map((k) => [k, L(k)]), ['RAIN', texts.rain()]], filter, 'id="filter"')}</div><div id="siteList">${stationList(s, true)}</div>`;
    case 'MEMBERS':
      return `<section class="card memberList">${heading(t('Droits d’accès', 'Access rights', 'صلاحيات الوصول'))}<p class="pad">${t('Un nouveau rôle s’applique à la prochaine connexion. Une session existante reste valide jusqu’à expiration du jeton (1 h).', 'Roles change at next login. Existing tokens stay valid until expiry (1 h).', 'يسري تغيير الدور عند تسجيل الدخول التالي. تنتهي الجلسة الحالية خلال ساعة.')}</p>${data.users.map((u) => `<div class="member"><span class="avatar">${h(u.name[0])}</span><div>${h(u.name)}<small>${h(u.email)}</small></div><strong>${L(u.role)}</strong>${u.email.endsWith('@oued.tn') ? icon('LockKeyhole') : tool('grant:' + u.id, 'Settings2', L('MEMBERS'))}</div>`).join('')}</section>`;
    case 'SYSTEM':
      return !data.system
        ? empty('…')
        : `<div class="columns sys"><section class="card">${heading('Gateway · ' + data.system.routes.length + ' routes')}${data.system.routes.map((u) => `<div class="member">${icon('Route')}<code>${h(u)}</code></div>`).join('')}</section><section class="card">${heading('Eureka')}${data.system.registered.map((u) => `<div class="member">${icon('Server')}${h(u)}</div>`).join('')}</section></div>
 <section class="card tableWrap">${heading(t('Requêtes récentes', 'Recent requests', 'آخر الطلبات'))}<table><tbody>${data.system.calls
   .slice(0, 25)
   .map(
     (c) =>
       `<tr><td>${fmt(c.time)}</td><td>${h(c.method)}</td><td dir="ltr"><code>${h(c.path)}</code></td><td>${c.status}</td><td>${c.millis} ms</td></tr>`,
   )
   .join('')}</tbody></table></section>`;
  }
}
function clock() {
  if (!$('#clock')) return;
  const time = new Date();
  $('#date').textContent = time.toLocaleDateString(t('fr-FR', 'en-GB', 'ar-TN'), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Tunis',
  });
  $('#clock').textContent = time.toLocaleTimeString('fr-FR', { timeZone: 'Africa/Tunis' });
}
// L'illustration reprend la station déjà chargée, sans requête supplémentaire.
function drawValley() {
  const node = $('.landscape');
  const site = node && auth ? currentSite() : null;
  syncValley(node, site, { t, icon, num, badge, texts, h });
}
function render() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.body.classList.toggle('expanded', expanded);
  if (!auth) {
    app.innerHTML = login();
    drawValley();
    return;
  }
  const typing = $('#search') === document.activeElement && $('#search');
  app.innerHTML =
    header() +
    `<main class="wrap workspace">${title()}${fail ? `<div class="banner">${icon('TriangleAlert')}${h(fail)} · ${t('Dernière synchronisation', 'Last sync', 'آخر تحديث')} ${fmt(lastUpdated, true)} ${button('refresh', t('Réessayer', 'Retry', 'إعادة'), 'RefreshCw', 'outline')}</div>` : ''}
 ${data.stations?.length ? content() : empty(fail ? '…' : t('Connexion aux stations…', 'Connecting…', 'جاري الاتصال…'))}
 <footer>${icon('Info', 15)} ${texts.simulation()} <span>${t('Sites fictifs · Prévisions expérimentales', 'Fictional sites · Experimental forecasts', 'مواقع افتراضية · توقعات تجريبية')}</span></footer></main>`;
  if (typing && $('#search')) {
    $('#search').focus();
    $('#search').setSelectionRange(typing.selectionStart, typing.selectionEnd);
  }
  clock();
  moveMap();
  drawValley();
}
let submitAction;
function dialog(title, body, action, caption = texts.save(), style = 'main') {
  submitAction = action;
  modal.innerHTML = `<div class="row bar"><h2>${title}</h2>${tool('close', 'X', texts.close())}</div><form class="stack" id="dialogForm">${body}<div class="error" role="alert"></div>${action ? `<button type="submit" class="btn wide ${style}">${caption}</button>` : ''}</form>`;
  if (!modal.open) modal.showModal();
}
const noteField = (name, label, attrs = '') =>
  field(name, label, '', '', `<textarea name="${name}" ${attrs} rows="3"></textarea>`);
const pair = (cap, value) => `<div class="row line"><span>${cap}</span><b>${value}</b></div>`;
const limits = (s) =>
  [
    ['watchCm', 'WATCH', 20],
    ['alertCm', 'ALERT', 21],
    ['criticalCm', 'CRITICAL', 22],
  ]
    .map(([k, label, min]) =>
      field(k, L(label) + ' (cm)', 'number', `required min="${min}" max="500" value="${s[k]}"`),
    )
    .join('');
function details(s) {
  const c = s.assessment,
    v = s.current;
  const reopen = c?.closed;
  const edit = button(
    'decide',
    reopen ? t('Rouvrir', 'Reopen', 'إعادة الفتح') : t('Fermer le passage', 'Close crossing', 'إغلاق المعبر'),
    'Construction',
    reopen ? 'main' : 'danger',
    reopen && s.risk !== 'NORMAL' ? 'disabled' : '',
  );
  dialog(
    h(s.name),
    `<div class="row">${badge(s.risk)} ${reopen ? badge('CLOSED') : ''}<small>${h(s.town)} · ${s.code}</small></div>
 ${c?.reason ? `<div class="warning"><b>${L(reopen ? 'CLOSED' : 'REOPENED')} · ${fmt(c.decided, true)}</b><p dir="auto">${h(c.reason)}</p></div>` : ''}
 <div>${pair(texts.level(), num(v?.level) + ' cm') + pair(texts.rain(), num(v?.rain) + ' mm/h') + pair(texts.forecast(), num(s.forecast?.sample === v?.id ? s.forecast?.nextRain : null) + ' mm/h') + pair(t('Dernier relevé', 'Last reading', 'آخر قراءة'), L(v?.source || 'UNKNOWN') + ' · ' + fmt(v?.at, true))}</div>
 <div class="limitRow">${['watch', 'alert', 'critical'].map((k) => `<div>${badge(k.toUpperCase())}<b>${s[k + 'Cm']} cm</b></div>`).join('')}</div>
 <small>${t('Seuils d’exercice. La prévision est la moyenne simulée des 30 prochaines minutes. Un tiret indique une donnée indisponible.', 'Exercise thresholds. Forecast is the simulated average over the next 30 minutes. A dash means unavailable.', 'عتبات تجريبية. التوقع هو متوسط محاكاة 30 دقيقة مقبلة. الشرطة تعني غياب البيانات.')}</small>
 <div class="buttons">${button('show:' + s.code, t('Voir la carte', 'Show map', 'الخريطة'), 'MapPin', 'outline')}
 ${isAdmin() ? button('limits', t('Seuils', 'Limits', 'العتبات'), 'SlidersHorizontal', 'outline') + button('drill', L('DRILL'), 'CloudRain') : isOfficer() && c ? edit : isTraveler() ? button('report', texts.report(), 'Flag') : ''}</div>
 ${isOfficer() && reopen && s.risk !== 'NORMAL' ? `<small>${t('Réouverture possible après retour au niveau normal.', 'Reopening requires a normal reading.', 'تحتاج إعادة الفتح إلى عودة المنسوب للوضع العادي.')}</small>` : ''}`,
  );
}
function go(dest) {
  page = dest;
  expanded = false;
  modal.close();
  search = '';
  filter = 'ALL';
  render();
  window.scrollTo(0, 0);
  refresh(true);
}
// Les boutons de la carte et des fiches déclenchent les mêmes actions.
async function perform(action) {
  const [op, id] = action.split(':');
  if (op === 'peek') {
    let input = $('.pass input');
    input.type = input.type === 'password' ? 'text' : 'password';
    $('.pass .tool').innerHTML = icon(input.type === 'password' ? 'Eye' : 'EyeOff');
    return;
  }
  if (op === 'register') {
    register = !register;
    return render();
  }
  if (op === 'close') return modal.close();
  if (op === 'logout') return exit();
  if (op === 'page') return go(id);
  if (op === 'refresh') return refresh(true);
  if (op === 'profile')
    return dialog(
      h(auth.user.name),
      `<p>${h(auth.user.email)} · ${L(auth.user.role)}</p>${button('logout', t('Déconnexion', 'Sign out', 'خروج'), 'LogOut', 'outline')}`,
    );
  if (!data.stations) return;
  if (op === 'detail' || op === 'focus' || op === 'show') {
    focus = id;
    rainView = false;
  }
  const s = currentSite(),
    c = s.assessment;
  switch (op) {
    case 'detail':
      return details(s);
    case 'show':
      dx = dy = 0;
      mapScale = 1;
      return go('HOME');
    case 'focus':
      if (expanded || innerWidth < 950) {
        render();
        return details(s);
      }
      break;
    case 'filter':
      if (id === 'CASES') return go('CASES');
      go('SITES');
      filter = id;
      break;
    case 'level':
    case 'rain':
      rainView = op === 'rain';
      break;
    case 'plus':
    case 'minus':
      mapScale = Math.min(3, Math.max(1, mapScale + (op === 'plus' ? 0.5 : -0.5)));
      return moveMap();
    case 'reset':
      mapScale = 1;
      dx = dy = 0;
      return moveMap();
    case 'expand':
      expanded = !expanded;
      break;
    case 'layers':
      showLabels = !showLabels;
      break;
    case 'newSite':
      return dialog(
        t('Nouvelle station', 'New station', 'محطة جديدة'),
        field('code', 'Code', 'text', 'required pattern="[A-Z]{3,6}" maxlength="6" placeholder="ABC"') +
          field('name', t('Nom', 'Name', 'الاسم'), 'text', 'required maxlength="45"') +
          field('town', t('Commune', 'Town', 'المدينة'), 'text', 'required maxlength="40"') +
          field('lat', 'Latitude · 35.755 – 35.915', 'number', 'step="any" min="35.755" max="35.915" required') +
          field('lon', 'Longitude · 10.45 – 10.64', 'number', 'step="any" min="10.45" max="10.64" required'),
        (v) => api('stations', 'POST', { ...v, lat: +v.lat, lon: +v.lon }),
      );
    case 'limits':
      return dialog(
        h(s.name),
        limits(s) +
          `<small>${t('Seuils croissants, appliqués dès la prochaine mesure.', 'Ascending limits apply from the next reading.', 'عتبات تصاعدية بداية من القياس التالي.')}</small>`,
        (v) =>
          api(
            'stations',
            'PUT',
            { watchCm: +v.watchCm, alertCm: +v.alertCm, criticalCm: +v.criticalCm, version: s.version },
            '/' + s.code + '/limits',
          ),
      );
    case 'grant': {
      let u = data.users.find((x) => x.id == id);
      return dialog(
        h(u.name),
        select(
          'role',
          ['TRAVELER', 'PROTECTION'].map((k) => [k, L(k)]),
          u.role,
        ),
        (v) => api('users', 'PUT', v, '/' + id),
      );
    }
    case 'stopWave':
      await api('exercises', 'DELETE', undefined, '/' + id);
      return refresh(true);
    case 'drill':
      return dialog(
        t('Simuler une crue', 'Simulate flood', 'محاكاة فيضان'),
        stationField() +
          field(
            'action',
            t('Scénario', 'Scenario', 'السيناريو'),
            '',
            '',
            select(
              'action',
              [
                ['FLOOD', t('Crue soudaine · critique', 'Flash flood · critical', 'فيضان مفاجئ · حرج')],
                [
                  'PROGRESSIVE',
                  t('Montée progressive · 30 secondes', 'Gradual rise · 30 seconds', 'ارتفاع تدريجي · 30 ثانية'),
                ],
                ['ALERT', L('ALERT')],
                ['WATCH', L('WATCH')],
                ['CLEAR', t('Décrue · retour à la normale', 'Receding water · normal', 'انخفاض المياه · عادي')],
                ['CUSTOM', t('Mesure personnalisée', 'Custom reading', 'قياس مخصص')],
              ],
              'FLOOD',
              'id="scenario"',
            ),
          ) +
          `<div class="buttons" id="custom" hidden>${field('level', texts.level() + ' (cm)', 'number', 'step=".1" min="0" max="1200" value="120" required')}${field('rain', texts.rain() + ' (mm/h)', 'number', 'step=".1" min="0" max="500" value="12" required')}</div><small>${texts.simulation()}</small>`,
        async (v) => {
          if (v.action === 'CUSTOM')
            await api('samples', 'POST', { code: v.code, level: +v.level, rain: +v.rain, source: 'DRILL' });
          else await request('monitoring-service/simulate/' + v.code + '/' + v.action, 'POST');
          focus = v.code;
          rainView = false;
          page = 'HOME';
        },
        t('Lancer la simulation', 'Run simulation', 'تشغيل المحاكاة'),
      );
    case 'decide':
      return dialog(
        h(s.name),
        badge(c.closed ? 'REOPENED' : 'CLOSED') +
          noteField(
            'reason',
            t('Motif public de la décision', 'Public reason', 'السبب العلني للقرار'),
            'required minlength="3" maxlength="180"',
          ),
        (v) => api('incidents', 'PUT', { reason: v.reason, closed: !c.closed, version: c.version }, '/' + s.code),
        t('Publier la décision', 'Publish decision', 'نشر القرار'),
        c.closed ? 'main' : 'danger',
      );
    case 'report':
      return dialog(
        texts.report(),
        stationField() +
          field(
            'kind',
            t('Type de danger', 'Hazard type', 'نوع الخطر'),
            '',
            '',
            select(
              'kind',
              ['WATER', 'BLOCKED', 'DAMAGE', 'OTHER'].map((k) => [k, L(k)]),
            ),
          ) +
          noteField('note', t('Description', 'Description', 'الوصف'), 'required minlength="3" maxlength="320"'),
        async (v) => {
          await api('reports', 'POST', v);
          page = 'REPORTS';
        },
        t('Transmettre', 'Submit', 'إرسال'),
      );
    case 'verify':
    case 'dismiss':
      return dialog(
        op === 'verify' ? L('VERIFIED') : L('DISMISSED'),
        `<p>${h(data.reports.find((r) => r.id == id).note)}</p>`,
        () => api('reports', 'PUT', { accepted: op === 'verify' }, '/' + id),
        t('Confirmer', 'Confirm', 'تأكيد'),
      );
    case 'sos':
      if (currentCalls().length) return go('CASES');
      return dialog(
        t('SOS d’exercice', 'Training SOS', 'استغاثة تجريبية'),
        `<div class="warning">${texts.simulation()}</div>` +
          stationField() +
          field(
            'people',
            t('Nombre de personnes', 'People', 'عدد الأشخاص'),
            'number',
            'value="1" required min="1" max="200"',
          ) +
          noteField(
            'note',
            t('Précisions facultatives', 'Optional details', 'تفاصيل اختيارية'),
            'maxlength="320"',
          ) +
          button(
            'gps',
            t('Ajouter ma position (facultatif)', 'Add my location (optional)', 'أضف موقعي (اختياري)'),
            'LocateFixed',
            'outline',
          ) +
          `<small id="gps">${t('Sans GPS, seule la station est utilisée.', 'Without GPS only the station is used.', 'عند غياب الموقع تُعتمد المحطة فقط.')}</small>`,
        async (v) => {
          const gps = $('#gps').dataset;
          await api('cases', 'POST', {
            ...v,
            people: +v.people,
            ...(gps.lat ? { lat: +gps.lat, lon: +gps.lon } : {}),
          });
          page = 'CASES';
        },
        t('Envoyer le SOS simulé', 'Send simulated SOS', 'إرسال نداء تجريبي'),
        'danger',
      );
    case 'gps': {
      const el = $('#gps');
      if (el.dataset.lat) {
        delete el.dataset.lat;
        el.textContent = t('Position retirée', 'Location removed', 'تم حذف الموقع');
        $('[data-act=gps]').textContent = t('Ajouter ma position', 'Add location', 'إضافة الموقع');
        return;
      }
      const unavailable = () =>
        (el.textContent = t(
          'GPS indisponible. Station uniquement.',
          'GPS unavailable. Station only.',
          'الموقع غير متاح. المحطة فقط.',
        ));
      el.textContent = '…';
      if (!navigator.geolocation) return unavailable();
      return navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          el.dataset.lat = coords.latitude;
          el.dataset.lon = coords.longitude;
          el.textContent = coords.latitude.toFixed(5) + ', ' + coords.longitude.toFixed(5);
          if (el.isConnected)
            $('[data-act=gps]').textContent = t('Supprimer ma position', 'Remove location', 'حذف الموقع');
        },
        unavailable,
        { timeout: 7000 },
      );
    }
    case 'step':
    case 'cancel': {
      const d = data.cases.find((x) => x.id == id);
      const next =
        op === 'cancel'
          ? 'CANCELLED'
          : { REQUESTED: 'EN_ROUTE', EN_ROUTE: 'ON_SITE', ON_SITE: 'RESOLVED' }[d.state];
      const free = data.teams?.filter((x) => !x.busy) || [];
      return dialog(
        'SOS #' + id + ' · ' + nameOf(d.code),
        next === 'EN_ROUTE'
          ? free.length
            ? field(
                'team',
                t('Unité disponible', 'Available team', 'فريق متاح'),
                '',
                '',
                select(
                  'team',
                  free.map((u) => [u.id, h(u.name) + ' · ' + h(u.base)]),
                  '',
                  'required',
                ),
              )
            : empty(t('Aucune unité disponible', 'No team available', 'لا يوجد فريق متاح'))
          : badge(next),
        next === 'EN_ROUTE' && !free.length
          ? null
          : (v) => api('cases', 'PUT', { team: v.team ? +v.team : null, state: next }, '/' + id),
        t('Confirmer', 'Confirm', 'تأكيد'),
      );
    }
    case 'seen':
      await api(
        'alerts',
        'PUT',
        data.alerts.filter((x) => !x.seen).map((x) => x.id),
        '/read',
      );
      return refresh(true);
    case 'notice': {
      const n = data.alerts.find((x) => x.id === id);
      await api('alerts', 'PUT', [id], '/read');
      if (['REPORT', 'DISMISSED', 'VERIFIED'].includes(n.kind)) return go('REPORTS');
      if (/^\d+$/.test(n.detail) && !['CLOSED', 'REOPENED'].includes(n.kind)) return go('CASES');
      focus = n.code;
      details(currentSite());
      return refresh(true);
    }
  }
  render();
}
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target,
    submit = form.querySelector('[type=submit]'),
    error = form.querySelector('.error');
  if (submit.disabled) return;
  submit.disabled = true;
  error.textContent = '';
  const values = Object.fromEntries(new FormData(form));
  try {
    if (form.id === 'authForm') {
      auth = await request('auth-service/auth/' + (register ? 'register' : 'login'), 'POST', values);
      sessionStorage.oued = JSON.stringify(auth);
      register = false;
      render();
    } else {
      await submitAction(values);
      modal.close();
      toast(t('Opération enregistrée', 'Saved', 'تم التسجيل'));
    }
    await refresh(true);
  } catch (err) {
    error.textContent = err.message;
  } finally {
    submit.disabled = false;
  }
});
document.addEventListener('click', (e) => {
  const act = e.target.closest('[data-act]')?.dataset.act;
  if (act) perform(act).catch((err) => toast(err.message));
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'language') {
    lang = localStorage.lang = e.target.value;
    render();
  }
  if (e.target.id === 'scenario') $('#custom').hidden = e.target.value !== 'CUSTOM';
  if (e.target.id === 'filter') {
    filter = e.target.value;
    $('#siteList').innerHTML = stationList(sites(), true);
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'search') {
    search = e.target.value;
    $('#siteList').innerHTML = stationList(sites(), true);
  }
});
let drag;
function moveMap() {
  const plane = $('.plane');
  if (!plane) return;
  const limit = (v, w) => Math.sign(v) * Math.min(Math.abs(v), (w * (mapScale - 1)) / 2);
  dx = limit(dx, plane.clientWidth);
  dy = limit(dy, plane.clientHeight);
  plane.style.transform = `translate(${dx}px, ${dy}px) scale(${mapScale})`;
  plane.style.setProperty('--pin', 1 / mapScale);
  plane.parentElement.style.touchAction = mapScale > 1 ? 'none' : 'pan-y';
}
document.addEventListener('pointerdown', (e) => {
  if (mapScale > 1 && e.target.closest('.viewport') && !e.target.closest('button')) {
    drag = [e.clientX - dx, e.clientY - dy];
    e.target.setPointerCapture(e.pointerId);
  }
});
document.addEventListener('pointermove', (e) => {
  if (drag) {
    dx = e.clientX - drag[0];
    dy = e.clientY - drag[1];
    moveMap();
  }
});
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => (drag = null));
window.addEventListener('resize', moveMap);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && expanded && !$('dialog[open]')) {
    expanded = false;
    render();
  }
});
render();
refresh();
setInterval(clock, 1000);
setInterval(() => {
  if (auth && !document.hidden && !drag) refresh();
}, 3000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh();
});
