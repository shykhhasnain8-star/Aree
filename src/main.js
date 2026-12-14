import { Capacitor, registerPlugin } from '@capacitor/core';
import './style.css';

const NativeReminders = registerPlugin('NativeReminders');
const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const categories = [
  { id: 'fajr', name: 'Fajr', icon: '🌅', kind: 'prayer' },
  { id: 'zuhr', name: 'Zuhr', icon: '☀️', kind: 'prayer' },
  { id: 'asr', name: 'Asr', icon: '🌤️', kind: 'prayer' },
  { id: 'maghrib', name: 'Maghrib', icon: '🌇', kind: 'prayer' },
  { id: 'isha', name: 'Isha', icon: '🌙', kind: 'prayer' },
  { id: 'gym', name: 'Gym', icon: '🏋️', kind: 'activity' },
  { id: 'madarsa', name: 'Madarsa / Hifz', icon: '📖', kind: 'activity' },
  { id: 'wakeup', name: 'Wake Up', icon: '⏰', kind: 'activity' },
  { id: 'sleep', name: 'Sleep', icon: '🌜', kind: 'activity' }
];
const messageSets = {
  fajr: [
    'Itni gehri neend? Fajr parh lo ji',
    'Utho na, Allah ne ek aur din diya hai',
    'Hasnain, wuzu karne jao jaldi',
    'Aaj Fajr parh kar mere liye dua karna',
    'Mere Hasnain abhi tak so rahe hain? 🙄',
    'Uth jao warna main baar baar notification bhejungi',
    'Hasnain, aaj bhi susti?'
  ],
  zuhr: [
    'Kaam rok do ji, pehle namaz',
    'Mere liye bhi dua karna namaz mein',
    'Itne busy mat hua karo, Allah ko bhi yaad kar lo',
    'Aaj Zuhr time par parhni hai!',
    'Main notification bhej rahi hoon aur tum abhi tak nahi uthey? 😂',
    'Itni der se kya kar rahe ho? Zuhr parh lo',
    'Hasnain, mujhe umeed hai tumne namaz parh li hogi ❤️'
  ],
  asr: [
    'Hasnain Asr nahi parhogey kya? Utho jaldi!',
    'Aaj bhi mujhe yaad dilana padega? Asr parh lo',
    'Chalo ji ab phone side par rakho aur namaz parho',
    'Itni bhi kya masroofiyat? Asr parh lo',
    'Aaj ki Asr ki namaz bhi time par honi chahiye',
    'Aur kitni dair? Chalo namaz parho',
    'Hasnain sahab! Asr ka waqt ho gaya hai'
  ],
  maghrib: [
    'Maghrib ka waqt nikalne se pehle parh lena',
    'Hasnain sahab, susti chhoro ab',
    'Kitni der lagaoge? Maghrib parh lo',
    'Chalo mere ache Hasnain, uth jao',
    'Aaj Maghrib ke baad mere liye dua karna',
    'Hasnain sahab, phone band aur wuzu shuru 🙄',
    'Abhi tak Maghrib nahi parhi?'
  ],
  isha: [
    'Hasnain, Allah ko yaad karke din khatam karo',
    'Phone rakh do aur wuzu kar lo',
    'Aaj Isha miss nahi karni please',
    'Hasnain sahab, main phir yaad dila rahi hoon 🙄',
    'Allah se apne dil ki har achi baat kehna',
    'Hasnain, aaj ka din namaz ke saath complete karo',
    'Mujhe umeed hai tum Isha zaroor parhoge ❤️'
  ],
  gym: [
    'Hasnain! Chalo utho ab gym jao, body banao mujhe body pasand hai 😜',
    'Janab gym jaane ka irada hai ya sirf sochna hai? 😂',
    'Chalo mere sust sahab, gym ka time ho gaya',
    'Mujhe strong Hasnain dekhna hai, ab gym jao ❤️',
    'Aaj apni strength par kaam karna hai',
    'Hasnain sahab, muscles apne aap nahi banenge 😂',
    'Phone side par rakho aur gym niklo'
  ],
  madarsa: [
    'Hasnain, madarsa jaane ka time ho gaya hai',
    'Hasnain! Der ho rahi hai madarsa jao',
    'Phone band karo aur Hifz par focus karo',
    'Hasnain, Quran ke liye bhi waqt nikalo',
    'Jaldi tayyar ho jao, waqt ho gaya',
    'Aaj revision bhi zaroor karna',
    'Aaj bhi apna target complete karna hai'
  ],
  wakeup: [
    'Jaldi utho, tumhara routine intezar kar raha hai',
    'Chalo ji bed chhoro aur fresh ho jao',
    'Hasnain sahab, aankhein kholo',
    'Aaj apne goals par kaam karna hai',
    'Uth jao warna dobara notification bhejungi 😜',
    'Aaj ka din achha banana hai ❤️',
    'Hasnain sahab, bed se bahar aaiye'
  ],
  sleep: [
    'Bas ab scrolling band karo 😒',
    'Neend poori karna bhi zaroori hai',
    'Kal Fajr ke liye jaldi sona',
    'Hasnain, apna khayal rakha karo',
    'Good night Hasnain, sweet dreams ✨',
    'Mujhe umeed hai kal ka din aur behtar hoga',
    'Itni raat tak jagna zaroori hai kya? 🙄'
  ]
};
const themes = {
  sand: { name: 'Warm Sand', bg: '#F2EBDD', surface: '#FFFDF7', surface2: '#E7DFCE', ink: '#30392D', muted: '#818477', primary: '#596B4E', primary2: '#718361', line: '#E3DDCF', soft: '#DCE4D4' },
  sage: { name: 'Soft Sage', bg: '#E9EEE5', surface: '#FAFCF8', surface2: '#DCE6D7', ink: '#303B31', muted: '#778276', primary: '#52705B', primary2: '#76917A', line: '#D8E1D4', soft: '#DDE9DE' },
  terracotta: { name: 'Clay & Cream', bg: '#F3E8DE', surface: '#FFFAF5', surface2: '#EAD7C8', ink: '#45352D', muted: '#8C776B', primary: '#A7654B', primary2: '#C07B5D', line: '#E9D9CD', soft: '#F0DDD1' },
  blue: { name: 'Dusty Blue', bg: '#E9EEF0', surface: '#FBFDFD', surface2: '#D8E3E6', ink: '#2F3C40', muted: '#78878A', primary: '#587780', primary2: '#76949C', line: '#D9E2E4', soft: '#DCE9EA' }
};
const defaults = {
  settings: { theme: 'sand', sound: true, vibrate: true, notifications: true },
  schedules: {},
  history: [],
  customReminders: []
};
let state = load();
let page = 'home', modal = null, toastTimer = null;

function normalizeState(raw) {
  const base = structuredClone(defaults);
  if (!raw || typeof raw !== 'object') return base;
  const merged = {
    ...base,
    ...raw,
    settings: { ...base.settings, ...(raw.settings && typeof raw.settings === 'object' ? raw.settings : {}) },
    schedules: {},
    history: Array.isArray(raw.history) ? raw.history : [],
    customReminders: Array.isArray(raw.customReminders) ? raw.customReminders.map(item => ({
      id: String(item.id || ('custom-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6))),
      name: String(item.name || 'Custom reminder'),
      time: String(item.time || ''),
      message: String(item.message || 'Reminder from Areesha'),
      days: Array.isArray(item.days) ? item.days.map(Number).filter(n => n >= 0 && n <= 6) : [0, 1, 2, 3, 4, 5, 6],
      enabled: item.enabled !== false
    })) : []
  };
  if (raw.schedules && typeof raw.schedules === 'object') {
    for (const [k, v] of Object.entries(raw.schedules)) {
      if (!v || typeof v !== 'object') continue;
      merged.schedules[k] = {
        time: String(v.time || ''),
        enabled: Boolean(v.enabled),
        days: Array.isArray(v.days) ? v.days.map(Number).filter(n => n >= 0 && n <= 6) : [0, 1, 2, 3, 4, 5, 6],
        multiple: Array.isArray(v.multiple) ? v.multiple.map(m => ({
          id: String(m.id || ('extra-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6))),
          time: String(m.time || ''),
          days: Array.isArray(m.days) ? m.days.map(Number).filter(n => n >= 0 && n <= 6) : [0, 1, 2, 3, 4, 5, 6],
          enabled: m.enabled !== false
        })).filter(m => m.time) : []
      };
    }
  }
  return merged;
}

function load() {
  try {
    return normalizeState(JSON.parse(localStorage.getItem('areesha-state') || '{}'));
  } catch {
    return structuredClone(defaults);
  }
}

function save() {
  localStorage.setItem('areesha-state', JSON.stringify(state));
  applyTheme();
}

function applyTheme() {
  const t = themes[state.settings.theme] || themes.sand;
  for (const [k, v] of Object.entries(t)) {
    if (k !== 'name') document.documentElement.style.setProperty('--' + k, v);
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.bg);
}

function esc(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function scheduleFor(id) {
  const s = state.schedules[id];
  if (!s) return { time: '', enabled: false, days: [0, 1, 2, 3, 4, 5, 6], multiple: [] };
  return {
    time: s.time || '',
    enabled: Boolean(s.enabled),
    days: Array.isArray(s.days) ? [...s.days] : [0, 1, 2, 3, 4, 5, 6],
    multiple: Array.isArray(s.multiple) ? s.multiple.map(x => ({ ...x, days: Array.isArray(x.days) ? [...x.days] : [0, 1, 2, 3, 4, 5, 6] })) : []
  };
}

function timeLabel(t) {
  if (!t) return 'Time not set';
  const [h, m] = t.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return t;
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${(h % 12 || 12).toString().padStart(2, '0')}:${String(m).padStart(2, '0')} ${ap}`;
}

function daysLabel(d) {
  if (!Array.isArray(d) || d.length === 0 || d.length === 7) return 'Every day';
  return d.map(i => days[i]).filter(Boolean).join(', ');
}

function today() {
  return new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' });
}

function activeReminderCount() {
  let count = 0;
  for (const c of categories) {
    const s = scheduleFor(c.id);
    if (s.enabled && s.time) count += 1;
    count += s.multiple.filter(m => m.enabled && m.time).length;
  }
  count += state.customReminders.filter(r => r.enabled && r.time).length;
  return count;
}

function render() {
  applyTheme();
  document.getElementById('app').innerHTML = `
<header class="topbar"><div class="brand"><div class="brand-mark">A</div><div><div class="brand-name">Areesha</div><div class="brand-sub">Your day, gently guided</div></div></div><button class="icon-btn" data-action="settings" aria-label="Settings">⚙</button></header>
<main class="page">${page === 'home' ? homePage() : page === 'schedule' ? schedulePage() : page === 'history' ? historyPage() : settingsPage()}</main>
<nav class="bottom-nav">${[['home', '⌂', 'Home'], ['schedule', '▦', 'Schedule'], ['history', '◷', 'History'], ['settings', '⚙', 'Settings']].map(([id, ic, n]) => `<button class="nav-item ${page === id ? 'active' : ''}" data-page="${id}"><span>${ic}</span>${n}</button>`).join('')}</nav>
${modal ? modalHTML() : ''}`;
  wire();
}

function homePage() {
  const prayers = categories.filter(c => c.kind === 'prayer');
  const acts = categories.filter(c => c.kind === 'activity');
  const enabled = activeReminderCount();
  return `<section class="greeting"><div class="eyebrow">${today()}</div><h1>Assalamualaikum,<br>Hasnain</h1><p>Aaj ka din achha banana hai ❤️<br>${enabled} reminders enabled so far</p><div class="decor"></div></section>
<div class="section-head"><h2>Prayer Times</h2><button class="text-btn" data-page="schedule">Edit times ↗</button></div>
<div class="prayer-grid">${prayers.map(c => {
    const s = scheduleFor(c.id);
    const extraCount = s.multiple.filter(m => m.enabled && m.time).length;
    return `<article class="prayer-card"><div class="prayer-top"><div class="prayer-icon">${c.icon}</div><button class="mini-edit" data-edit="${c.id}">EDIT</button></div><div class="prayer-time">${timeLabel(s.time)}</div><div class="prayer-name">${c.name}</div><div class="prayer-meta">${s.enabled ? (extraCount ? `Active · +${extraCount} extra` : 'Reminder active') : 'Reminder off'}</div></article>`;
  }).join('')}</div>
<div class="section-head"><h2>Daily Activities</h2><button class="text-btn" data-page="schedule">Manage all ↗</button></div>
<div class="activity-list">${acts.map(c => activityRow(c)).join('')}</div>
<div class="section-head"><h2>Quick actions</h2><span class="subtle">Your routine tools</span></div>
<div class="quick-grid"><button class="quick" data-action="add"><b>＋</b>Add reminder</button><button class="quick" data-page="history"><b>◷</b>History</button><button class="quick" data-action="permission"><b>♢</b>Notifications</button></div>`;
}

function activityRow(c) {
  const s = scheduleFor(c.id);
  const extraCount = s.multiple.filter(m => m.enabled && m.time).length;
  return `<div class="activity-card"><div class="activity-icon">${c.icon}</div><div class="activity-info"><div class="activity-title">${c.name}</div><div class="activity-time">${timeLabel(s.time)} · ${s.enabled ? 'Enabled' : 'Not scheduled'}${extraCount ? ` · +${extraCount}` : ''}</div></div><button class="switch ${s.enabled ? 'on' : ''}" data-toggle="${c.id}" aria-label="Toggle ${c.name}"></button><button class="mini-edit" data-edit="${c.id}">Edit</button></div>`;
}

function schedulePage() {
  return `<div class="section-head"><h2>My Schedule</h2><span class="subtle">Set your own times</span></div>
<div class="panel"><h3>Prayer reminders</h3>${categories.filter(c => c.kind === 'prayer').map(c => scheduleRow(c)).join('')}</div>
<div class="panel"><h3>Daily activities</h3>${categories.filter(c => c.kind === 'activity').map(c => scheduleRow(c)).join('')}</div>
<div class="panel"><h3>Custom reminders</h3>${state.customReminders.length ? state.customReminders.map(r => `<div class="list-row"><div class="activity-icon">✦</div><div class="grow"><strong>${esc(r.name)}</strong><small>${timeLabel(r.time)} · ${daysLabel(r.days)} · ${esc(r.message)}</small></div><div class="row-actions"><button class="switch ${r.enabled ? 'on' : ''}" data-custom-toggle="${esc(r.id)}" aria-label="Toggle ${esc(r.name)}"></button><button class="text-btn" data-custom-delete="${esc(r.id)}">Delete</button></div></div>`).join('') : `<div class="subtle">No custom reminders yet. Add one below.</div>`}</div>
<button class="btn full" data-action="add">＋ Add custom reminder</button>
<p class="subtle" style="text-align:center;margin-top:12px">Prayer times are manual. You can change them whenever needed.</p>`;
}

function scheduleRow(c) {
  const s = scheduleFor(c.id);
  const extraCount = s.multiple.length;
  return `<div class="list-row"><div class="activity-icon">${c.icon}</div><div class="grow"><strong>${c.name}</strong><small>${timeLabel(s.time)} · ${daysLabel(s.days)} · ${s.enabled ? 'Active' : 'Inactive'}${extraCount ? ` · ${extraCount} extra` : ''}</small></div><button class="text-btn" data-edit="${c.id}">Edit</button></div>`;
}

function historyPage() {
  const items = [...state.history].reverse().slice(0, 60);
  return `<div class="section-head"><h2>Notification History</h2><button class="text-btn" data-action="clear-history">Clear</button></div>${items.length ? `<div class="panel">${items.map(x => `<div class="list-row"><div class="activity-icon">🔔</div><div class="grow"><strong>${esc(x.title)}</strong><small>${esc(x.body)} · ${new Date(x.at || Date.now()).toLocaleString()}</small></div></div>`).join('')}</div>` : `<div class="empty">Your notification history will appear here once reminders are triggered.</div>`}`;
}

function settingsPage() {
  const t = state.settings.theme;
  return `<div class="section-head"><h2>Settings</h2><span class="subtle">Make Areesha yours</span></div>
<div class="panel"><h3>Choose your theme</h3><div class="theme-grid">${Object.entries(themes).map(([id, x]) => `<button class="theme-option ${t === id ? 'active' : ''}" data-theme="${id}"><div class="swatches"><i style="background:${x.bg}"></i><i style="background:${x.primary}"></i><i style="background:${x.surface}"></i></div><b>${x.name}</b><small>Soft, calm and easy on eyes</small></button>`).join('')}</div></div>
<div class="panel"><h3>Notification preferences</h3>
<div class="list-row"><div class="grow"><strong>Notifications enabled</strong><small>Allow scheduled reminders</small></div><button class="switch ${state.settings.notifications ? 'on' : ''}" data-setting="notifications"></button></div>
<div class="list-row"><div class="grow"><strong>Notification sound</strong><small>Use the phone's default notification sound</small></div><button class="switch ${state.settings.sound ? 'on' : ''}" data-setting="sound"></button></div>
<div class="list-row"><div class="grow"><strong>Vibration</strong><small>Vibrate with reminders</small></div><button class="switch ${state.settings.vibrate ? 'on' : ''}" data-setting="vibrate"></button></div></div>
<div class="panel"><h3>App tools</h3>
<button class="btn secondary full" data-action="permission">Set notification permissions</button><div style="height:9px"></div>
<button class="btn outline full" data-action="export">Export my data</button><div style="height:9px"></div>
<button class="btn outline full" data-action="import">Import backup</button><div style="height:9px"></div>
<button class="btn danger full" data-action="reset">Reset app data</button></div>
<div class="subtle" style="text-align:center;padding:5px 0 18px">Areesha · Version 1.0.0</div>`;
}

function modalHTML() {
  if (modal.type === 'edit') {
    const c = categories.find(x => x.id === modal.id);
    const s = modal.draft || scheduleFor(modal.id);
    const selectedDays = Array.isArray(s.days) ? s.days : [0, 1, 2, 3, 4, 5, 6];
    const extras = Array.isArray(s.multiple) ? s.multiple : [];
    return `<div class="modal-backdrop" data-action="backdrop"><section class="modal"><div class="modal-head"><h2>${c.icon} ${c.name} reminder</h2><button class="close" data-action="close">×</button></div>
<div class="field"><label>PRIMARY REMINDER TIME</label><input id="edit-time" type="time" value="${esc(s.time)}"></div>
<div class="field"><label>REPEAT ON</label><div class="chips">${days.map((d, i) => `<button type="button" class="chip ${selectedDays.includes(i) ? 'selected' : ''}" data-day="${i}">${d}</button>`).join('')}</div></div>
<div class="field"><label>EXTRA TIMES FOR ${c.name.toUpperCase()}</label>
<div class="form-row"><input id="extra-time" type="time"><button type="button" class="btn secondary small" data-action="add-extra">+ Add time</button></div>
${extras.length ? `<div class="panel" style="padding:10px;margin:8px 0 0">${extras.map((m, idx) => `<div class="list-row"><div class="grow"><strong>${esc(timeLabel(m.time))}</strong><small>${esc(daysLabel(m.days))}</small></div><button type="button" class="text-btn" data-remove-extra="${idx}">Remove</button></div>`).join('')}</div>` : `<div class="subtle">No extra times added yet.</div>`}
</div>
<div class="field"><label>WEEKDAY MESSAGES (SUN – SAT)</label><div class="subtle">Each weekday has its own message.</div><div class="panel" style="padding:10px;margin:0">${days.map((dayName, i) => `<div class="list-row"><span class="subtle" style="min-width:34px">${dayName}</span><div class="grow"><small>${esc((messageSets[c.id] || [])[i] || 'Reminder from Areesha')}</small></div></div>`).join('')}</div></div>
<div class="field"><label>ENABLE REMINDER</label><button type="button" id="edit-enabled" class="switch ${s.enabled ? 'on' : ''}" data-action="edit-enabled"></button></div>
<button type="button" class="btn full" data-action="save-edit">Save reminder</button></section></div>`;
  }
  if (modal.type === 'custom') {
    return `<div class="modal-backdrop" data-action="backdrop"><section class="modal"><div class="modal-head"><h2>Add custom reminder</h2><button class="close" data-action="close">×</button></div>
<div class="field"><label>REMINDER NAME</label><input id="custom-name" placeholder="e.g. Drink water"></div>
<div class="field"><label>TIME</label><input id="custom-time" type="time"></div>
<div class="field"><label>MESSAGE</label><input id="custom-message" placeholder="Your reminder message"></div>
<div class="field"><label>REPEAT ON</label><div class="chips">${days.map((d, i) => `<button type="button" class="chip selected" data-custom-day="${i}">${d}</button>`).join('')}</div></div>
<button type="button" class="btn full" data-action="save-custom">Add reminder</button></section></div>`;
  }
  return '';
}

function captureEditDraft() {
  if (!modal || modal.type !== 'edit') return null;
  const currentDraft = modal.draft || scheduleFor(modal.id);
  const timeEl = document.getElementById('edit-time');
  const enabledEl = document.getElementById('edit-enabled');
  const selectedDayBtns = [...document.querySelectorAll('[data-day].selected')];
  return {
    time: timeEl ? timeEl.value : currentDraft.time,
    enabled: enabledEl ? enabledEl.classList.contains('on') : Boolean(currentDraft.enabled),
    days: selectedDayBtns.length || document.querySelectorAll('[data-day]').length === 0
      ? selectedDayBtns.map(b => Number(b.dataset.day))
      : currentDraft.days,
    multiple: Array.isArray(currentDraft.multiple) ? currentDraft.multiple : []
  };
}

function wire() {
  document.querySelectorAll('[data-page]').forEach(b => {
    b.onclick = () => {
      page = b.dataset.page;
      modal = null;
      render();
    };
  });
  document.querySelectorAll('[data-edit]').forEach(b => {
    b.onclick = () => {
      const id = b.dataset.edit;
      modal = { type: 'edit', id, draft: scheduleFor(id) };
      render();
    };
  });
  document.querySelectorAll('[data-toggle]').forEach(b => {
    b.onclick = () => toggleSchedule(b.dataset.toggle);
  });
  document.querySelectorAll('[data-custom-toggle]').forEach(b => {
    b.onclick = () => toggleCustomReminder(b.dataset.customToggle);
  });
  document.querySelectorAll('[data-custom-delete]').forEach(b => {
    b.onclick = () => deleteCustomReminder(b.dataset.customDelete);
  });
  document.querySelectorAll('[data-remove-extra]').forEach(b => {
    b.onclick = () => {
      const draft = captureEditDraft();
      if (!draft) return;
      const idx = Number(b.dataset.removeExtra);
      draft.multiple = draft.multiple.filter((_, i) => i !== idx);
      modal.draft = draft;
      render();
    };
  });
  document.querySelectorAll('[data-theme]').forEach(b => {
    b.onclick = () => {
      state.settings.theme = b.dataset.theme;
      save();
      render();
      toast('Theme updated');
    };
  });
  document.querySelectorAll('[data-setting]').forEach(b => {
    b.onclick = () => {
      const k = b.dataset.setting;
      state.settings[k] = !state.settings[k];
      save();
      syncAll();
      render();
    };
  });
  document.querySelectorAll('[data-action]').forEach(b => {
    b.onclick = e => action(b.dataset.action, e);
  });
  document.querySelectorAll('[data-day]').forEach(b => {
    b.onclick = () => b.classList.toggle('selected');
  });
  document.querySelectorAll('[data-custom-day]').forEach(b => {
    b.onclick = () => b.classList.toggle('selected');
  });
}

function action(a, e) {
  if (a === 'settings') { page = 'settings'; render(); }
  if (a === 'close') { modal = null; render(); }
  if (a === 'backdrop' && e.target.classList.contains('modal-backdrop')) { modal = null; render(); }
  if (a === 'edit-enabled') {
    const sw = document.getElementById('edit-enabled');
    if (sw) sw.classList.toggle('on');
  }
  if (a === 'add-extra') addExtraTime();
  if (a === 'save-edit') saveEdit();
  if (a === 'add') { modal = { type: 'custom' }; render(); }
  if (a === 'save-custom') saveCustom();
  if (a === 'permission') requestPermissions();
  if (a === 'clear-history') { state.history = []; save(); render(); toast('History cleared'); }
  if (a === 'export') exportData();
  if (a === 'import') importData();
  if (a === 'reset' && confirm('Reset all Areesha data?')) {
    localStorage.removeItem('areesha-state');
    state = load();
    syncAll();
    render();
    toast('App data reset');
  }
}

function addExtraTime() {
  const draft = captureEditDraft();
  if (!draft) return;
  const tVal = document.getElementById('extra-time')?.value || '';
  if (!tVal) {
    toast('Select an extra time first');
    return;
  }
  if (draft.multiple.some(m => m.time === tVal)) {
    toast('This extra time is already added');
    return;
  }
  draft.multiple.push({
    id: modal.id + '-extra-' + tVal.replace(':', ''),
    time: tVal,
    days: draft.days.length ? [...draft.days] : [0, 1, 2, 3, 4, 5, 6],
    enabled: true
  });
  modal.draft = draft;
  render();
  toast('Extra time added');
}

function toggleSchedule(id) {
  const s = scheduleFor(id);
  s.enabled = !s.enabled;
  state.schedules[id] = s;
  save();
  syncAll();
  render();
  toast(s.enabled ? 'Reminder enabled' : 'Reminder disabled');
}

async function saveEdit() {
  const id = modal.id;
  const draft = captureEditDraft() || scheduleFor(id);
  const s = {
    time: draft.time,
    days: draft.days,
    enabled: draft.enabled,
    multiple: draft.multiple
  };
  state.schedules[id] = s;
  save();
  modal = null;
  await syncAll();
  render();
  toast('Reminder saved');
}

function saveCustom() {
  const name = document.getElementById('custom-name').value.trim();
  const time = document.getElementById('custom-time').value;
  const msg = document.getElementById('custom-message').value.trim();
  if (!name || !time || !msg) {
    toast('Please complete all fields');
    return;
  }
  const daysSelected = [...document.querySelectorAll('[data-custom-day].selected')].map(b => Number(b.dataset.customDay));
  state.customReminders.push({
    id: 'custom-' + Date.now(),
    name,
    time,
    message: msg,
    days: daysSelected,
    enabled: true
  });
  save();
  modal = null;
  syncAll();
  render();
  toast('Custom reminder added');
}

function toggleCustomReminder(id) {
  const item = state.customReminders.find(r => r.id === id);
  if (!item) return;
  item.enabled = !item.enabled;
  save();
  syncAll();
  render();
  toast(item.enabled ? 'Custom reminder enabled' : 'Custom reminder disabled');
}

function deleteCustomReminder(id) {
  const before = state.customReminders.length;
  state.customReminders = state.customReminders.filter(r => r.id !== id);
  if (state.customReminders.length === before) return;
  save();
  syncAll();
  render();
  toast('Custom reminder deleted');
}

async function requestPermissions() {
  if (Capacitor.isNativePlatform()) {
    try {
      const r = await NativeReminders.requestPermissions();
      toast(r?.granted ? 'Notifications allowed' : 'Please allow notifications in Android settings');
    } catch {
      toast('Open Android settings to allow notifications');
    }
  } else {
    toast('Notifications work in the installed Android app');
  }
}

function messagesByWeekday(id) {
  const list = messageSets[id] || [];
  if (!list.length) return Array(7).fill('Reminder from Areesha');
  return Array.from({ length: 7 }, (_, i) => list[i % list.length]);
}

function messageFor(id, dayIndex = new Date().getDay()) {
  const list = messageSets[id] || [];
  if (!list.length) return 'Reminder from Areesha';
  const idx = ((dayIndex % 7) + 7) % 7;
  return list[idx % list.length];
}

async function syncHistoryFromNative() {
  if (!Capacitor.isNativePlatform() || typeof NativeReminders.getHistory !== 'function') return;
  try {
    const res = await NativeReminders.getHistory();
    if (Array.isArray(res?.items) && res.items.length) {
      const seen = new Set(state.history.map(h => `${h.id || ''}|${h.at || ''}|${h.body || ''}`));
      let added = false;
      for (const item of res.items) {
        const key = `${item.id || ''}|${item.at || ''}|${item.body || ''}`;
        if (!seen.has(key)) {
          seen.add(key);
          state.history.push({
            id: item.id || '',
            title: item.title || 'Areesha reminder',
            body: item.body || '',
            at: item.at || Date.now()
          });
          added = true;
        }
      }
      if (state.history.length > 200) state.history = state.history.slice(-200);
      if (added) save();
    }
  } catch {
    // Ignore history read error if native method is unavailable
  }
}

async function syncAll() {
  if (!Capacitor.isNativePlatform()) return;
  await syncHistoryFromNative();
  if (!state.settings.notifications) {
    try {
      await NativeReminders.replaceAll({ reminders: [] });
    } catch {
      // Ignore
    }
    return;
  }
  const all = [];
  for (const c of categories) {
    const s = scheduleFor(c.id);
    const weekdayMsgs = messagesByWeekday(c.id);
    if (s.enabled && s.time) {
      all.push({
        id: c.id,
        title: c.name,
        body: messageFor(c.id),
        weekdayMessages: weekdayMsgs,
        time: s.time,
        days: s.days,
        enabled: true,
        sound: state.settings.sound,
        vibrate: state.settings.vibrate
      });
    }
    for (const m of s.multiple) {
      if (m.enabled && m.time) {
        all.push({
          id: m.id || `${c.id}_extra_${m.time}`,
          title: c.name,
          body: messageFor(c.id),
          weekdayMessages: weekdayMsgs,
          time: m.time,
          days: m.days && m.days.length ? m.days : s.days,
          enabled: true,
          sound: state.settings.sound,
          vibrate: state.settings.vibrate
        });
      }
    }
  }
  for (const r of state.customReminders) {
    if (r.enabled && r.time) {
      const customMsgs = Array(7).fill(r.message);
      all.push({
        id: r.id,
        title: r.name,
        body: r.message,
        weekdayMessages: customMsgs,
        time: r.time,
        days: r.days,
        enabled: true,
        sound: state.settings.sound,
        vibrate: state.settings.vibrate
      });
    }
  }
  try {
    await NativeReminders.replaceAll({ reminders: all });
  } catch (e) {
    console.warn(e);
    toast('Could not sync native reminders');
  }
}

function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'areesha-backup.json';
  a.click();
  URL.revokeObjectURL(url);
}

function importData() {
  const i = document.createElement('input');
  i.type = 'file';
  i.accept = 'application/json';
  i.onchange = async () => {
    try {
      const parsed = JSON.parse(await i.files[0].text());
      state = normalizeState(parsed);
      save();
      await syncAll();
      render();
      toast('Backup restored');
    } catch {
      toast('Invalid backup file');
    }
  };
  i.click();
}

function toast(t) {
  const old = document.querySelector('.toast');
  old?.remove();
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = t;
  document.body.append(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 2500);
}

render();
syncHistoryFromNative().then(() => {
  if (page === 'history') render();
});
window.addEventListener('focus', async () => {
  await syncHistoryFromNative();
  await syncAll();
  if (page === 'history') render();
});
