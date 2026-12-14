import { Capacitor, registerPlugin } from '@capacitor/core';

const NativeReminders = registerPlugin('NativeReminders');

const STORAGE_KEY = 'areesha_app_state_v1';

const THEMES = {
  sand: {
    name: 'Warm Sand',
    sub: 'Soft sage & warm cream',
    swatches: ['#f2ebdd', '#596b4e', '#e7dfce'],
    vars: {
      '--bg': '#f2ebdd',
      '--surface': '#fffdf7',
      '--surface2': '#e7dfce',
      '--ink': '#30392d',
      '--muted': '#818477',
      '--primary': '#596b4e',
      '--primary2': '#718361',
      '--line': '#e3ddcf',
      '--soft': '#dce4d4',
    },
  },
  sage: {
    name: 'Soft Sage',
    sub: 'Calm botanical moss',
    swatches: ['#e7ece3', '#3f5946', '#d6dfd1'],
    vars: {
      '--bg': '#e7ece3',
      '--surface': '#fbFDF9',
      '--surface2': '#d6dfd1',
      '--ink': '#233127',
      '--muted': '#68776b',
      '--primary': '#3f5946',
      '--primary2': '#55725c',
      '--line': '#d2ddd0',
      '--soft': '#cce0d0',
    },
  },
  clay: {
    name: 'Clay & Cream',
    sub: 'Warm terracotta & linen',
    swatches: ['#f4eae2', '#8f4f3c', '#ead9cc'],
    vars: {
      '--bg': '#f4eae2',
      '--surface': '#fffcfa',
      '--surface2': '#ead9cc',
      '--ink': '#382924',
      '--muted': '#877269',
      '--primary': '#8f4f3c',
      '--primary2': '#a8634e',
      '--line': '#e7d7ca',
      '--soft': '#ebd6cb',
    },
  },
  dusk: {
    name: 'Dusty Blue',
    sub: 'Quiet slate & mist',
    swatches: ['#e6ecf2', '#3e5872', '#d5e0ea'],
    vars: {
      '--bg': '#e6ecf2',
      '--surface': '#fbfdff',
      '--surface2': '#d5e0ea',
      '--ink': '#22303e',
      '--muted': '#677787',
      '--primary': '#3e5872',
      '--primary2': '#53708d',
      '--line': '#cfdbe6',
      '--soft': '#cedde9',
    },
  },
};

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DEFAULT_PRAYERS = [
  { id: 'fajr', name: 'Fajr', icon: '🌅', time: '', enabled: false, sound: true, vibrate: true, days: [0,1,2,3,4,5,6], note: '' },
  { id: 'dhuhr', name: 'Dhuhr', icon: '☀️', time: '', enabled: false, sound: true, vibrate: true, days: [0,1,2,3,4,5,6], note: '' },
  { id: 'asr', name: 'Asr', icon: '🌤️', time: '', enabled: false, sound: true, vibrate: true, days: [0,1,2,3,4,5,6], note: '' },
  { id: 'maghrib', name: 'Maghrib', icon: '🌇', time: '', enabled: false, sound: true, vibrate: true, days: [0,1,2,3,4,5,6], note: '' },
  { id: 'isha', name: 'Isha', icon: '🌙', time: '', enabled: false, sound: true, vibrate: true, days: [0,1,2,3,4,5,6], note: '' },
];

const DEFAULT_ACTIVITIES = [
  { id: 'gym', title: 'Gym', icon: '🏋️', time: '', enabled: false, sound: true, vibrate: true, days: [1,2,3,4,5,6], note: '' },
  { id: 'madarsa', title: 'Madarsa / Hifz', icon: '📖', time: '', enabled: false, sound: true, vibrate: true, days: [0,1,2,3,4,5,6], note: '' },
  { id: 'wakeup', title: 'Wake Up', icon: '⏰', time: '', enabled: false, sound: true, vibrate: true, days: [0,1,2,3,4,5,6], note: '' },
  { id: 'sleep', title: 'Sleep', icon: '😴', time: '', enabled: false, sound: true, vibrate: true, days: [0,1,2,3,4,5,6], note: '' },
];

const DEFAULT_WEEKDAY_MESSAGES = FULL_DAYS.map((d) => `Areesha ${d} reminder`);

function defaultState() {
  return {
    tab: 'home',
    theme: 'sand',
    profileName: 'Areesha',
    prayers: structuredClone(DEFAULT_PRAYERS),
    activities: structuredClone(DEFAULT_ACTIVITIES),
    customReminders: [],
    weekdayMessages: [...DEFAULT_WEEKDAY_MESSAGES],
    history: [],
    permissionsAsked: false,
  };
}

let state = loadState();
let modal = null;
let toastTimer = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      prayers: Array.isArray(parsed.prayers) && parsed.prayers.length ? parsed.prayers : base.prayers,
      activities: Array.isArray(parsed.activities) && parsed.activities.length ? parsed.activities : base.activities,
      customReminders: Array.isArray(parsed.customReminders) ? parsed.customReminders : [],
      weekdayMessages: Array.isArray(parsed.weekdayMessages) && parsed.weekdayMessages.length === 7
        ? parsed.weekdayMessages
        : base.weekdayMessages,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function applyTheme() {
  const t = THEMES[state.theme] || THEMES.sand;
  const root = document.documentElement;
  for (const [k, v] of Object.entries(t.vars)) {
    root.style.setProperty(k, v);
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', t.vars['--bg']);
}

function toast(msg) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.textContent = '';
    el.remove();
  }, 3200);
}

function formatTime12(time24) {
  if (!time24 || !/^\d{2}:\d{2}$/.test(time24)) return 'Time not set';
  const [hStr, mStr] = time24.split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return 'Time not set';
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${String(m).padStart(2, '0')} ${ampm}`;
}

function formatDays(days) {
  if (!Array.isArray(days) || days.length === 0) return 'No days selected';
  if (days.length === 7) return 'Every day';
  return days.map((d) => DAYS[d]).filter(Boolean).join(', ');
}

function getAllSchedulableReminders() {
  const dayIdx = new Date().getDay();
  const dayMsg = (state.weekdayMessages && state.weekdayMessages[dayIdx]) || 'Areesha reminder';
  const list = [];

  for (const p of state.prayers) {
    if (p.enabled && p.time) {
      list.push({
        id: `prayer_${p.id}`,
        title: `${p.name} — ${state.profileName || 'Areesha'}`,
        body: p.note?.trim() ? `${p.note.trim()} · ${dayMsg}` : `${p.name} time · ${dayMsg}`,
        time: p.time,
        days: Array.isArray(p.days) ? p.days : [0,1,2,3,4,5,6],
        sound: p.sound !== false,
        vibrate: p.vibrate !== false,
        enabled: true,
        weekdayMessages: state.weekdayMessages,
      });
    }
  }

  for (const a of state.activities) {
    if (a.enabled && a.time) {
      list.push({
        id: `activity_${a.id}`,
        title: `${a.title} — ${state.profileName || 'Areesha'}`,
        body: a.note?.trim() ? `${a.note.trim()} · ${dayMsg}` : `${a.title} routine · ${dayMsg}`,
        time: a.time,
        days: Array.isArray(a.days) ? a.days : [0,1,2,3,4,5,6],
        sound: a.sound !== false,
        vibrate: a.vibrate !== false,
        enabled: true,
        weekdayMessages: state.weekdayMessages,
      });
    }
  }

  for (const c of state.customReminders) {
    if (c.enabled && c.time) {
      list.push({
        id: `custom_${c.id}`,
        title: `${c.title || 'Reminder'} — ${state.profileName || 'Areesha'}`,
        body: c.note?.trim() ? `${c.note.trim()} · ${dayMsg}` : dayMsg,
        time: c.time,
        days: Array.isArray(c.days) ? c.days : [0,1,2,3,4,5,6],
        sound: c.sound !== false,
        vibrate: c.vibrate !== false,
        enabled: true,
        weekdayMessages: state.weekdayMessages,
      });
    }
  }

  return list;
}

async function syncAll(askPermsIfNeeded = false) {
  saveState();
  if (!Capacitor.isNativePlatform()) {
    return;
  }
  try {
    if (askPermsIfNeeded && !state.permissionsAsked) {
      state.permissionsAsked = true;
      saveState();
      await NativeReminders.requestPermissions();
    }
    const all = getAllSchedulableReminders();
    await NativeReminders.replaceAll({ reminders: all });
    try {
      const hist = await NativeReminders.getHistory();
      if (hist && Array.isArray(hist.items)) {
        state.history = hist.items.slice(-100).reverse();
        saveState();
      }
    } catch {}
  } catch (e) {
    console.warn(e);
    toast('Sync failed: ' + (e?.message || String(e)));
  }
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderHome() {
  const activeCount = getAllSchedulableReminders().length;
  return `
    <div class="page">
      <div class="greeting">
        <div class="decor"></div>
        <div class="eyebrow">DAILY ROUTINE</div>
        <h1>Assalamu Alaikum, ${escapeHtml(state.profileName || 'Areesha')}</h1>
        <p>${activeCount} active reminder${activeCount === 1 ? '' : 's'} scheduled · Manual times set by you.</p>
      </div>

      <div class="section-head">
        <h2>Salah Times</h2>
        <span class="subtle">Tap Edit to set time</span>
      </div>
      <div class="prayer-grid">
        ${state.prayers.map((p) => `
          <div class="prayer-card">
            <div class="prayer-top">
              <div class="prayer-icon">${p.icon}</div>
              <button class="mini-edit" data-edit-prayer="${p.id}">EDIT</button>
            </div>
            <div class="prayer-time">${formatTime12(p.time)}</div>
            <div class="prayer-name">${escapeHtml(p.name)}</div>
            <div class="prayer-meta">${p.enabled && p.time ? `Reminder on · ${formatDays(p.days)}` : 'Reminder off'}</div>
          </div>
        `).join('')}
      </div>

      <div class="section-head">
        <h2>Daily Activities</h2>
        <button class="text-btn" data-nav="schedule">Manage all ↗</button>
      </div>
      <div class="activity-list">
        ${state.activities.map((a) => `
          <div class="activity-card">
            <div class="activity-icon">${a.icon}</div>
            <div class="activity-info">
              <div class="activity-title">${escapeHtml(a.title)}</div>
              <div class="activity-time">${formatTime12(a.time)} · ${a.enabled && a.time ? 'Enabled' : 'Not scheduled'}</div>
            </div>
            <button class="switch ${a.enabled ? 'on' : ''}" data-toggle-activity="${a.id}" aria-label="Toggle ${escapeHtml(a.title)}"></button>
            <button class="text-btn" data-edit-activity="${a.id}">Edit</button>
          </div>
        `).join('')}
      </div>

      <div class="section-head">
        <h2>Quick actions</h2>
        <span class="subtle">Your routine tools</span>
      </div>
      <div class="quick-grid">
        <button class="quick" data-open-custom><b>+</b>Add reminder</button>
        <button class="quick" data-nav="schedule"><b>◷</b>Schedule</button>
        <button class="quick" data-nav="history"><b>◇</b>Notifications</button>
      </div>
    </div>
  `;
}

function renderSchedule() {
  return `
    <div class="page">
      <div class="section-head">
        <h2>Custom Reminders</h2>
        <button class="btn small" data-open-custom>+ New</button>
      </div>
      ${state.customReminders.length ? `
        <div class="panel">
          ${state.customReminders.map((c) => `
            <div class="list-row">
              <div class="grow">
                <strong>${escapeHtml(c.title || 'Custom reminder')}</strong>
                <small>${formatTime12(c.time)} · ${formatDays(c.days)}${c.note ? ` · ${escapeHtml(c.note)}` : ''}</small>
              </div>
              <div class="row-actions">
                <button class="switch ${c.enabled ? 'on' : ''}" data-toggle-custom="${c.id}"></button>
                <button class="text-btn" data-edit-custom="${c.id}">Edit</button>
                <button class="text-btn" data-del-custom="${c.id}">Delete</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `<div class="empty">No custom reminders yet. Tap "+ New" to add one.</div>`}

      <div class="section-head">
        <h2>Weekday Messages</h2>
        <span class="subtle">Sun–Sat custom text</span>
      </div>
      <div class="panel">
        ${FULL_DAYS.map((dayName, idx) => `
          <div class="field">
            <label>${dayName}</label>
            <input type="text" data-weekday-msg="${idx}" value="${escapeHtml(state.weekdayMessages[idx] || '')}" placeholder="Message for ${dayName}" />
          </div>
        `).join('')}
        <button class="btn full" id="saveWeekdayMsgsBtn">Save Weekday Messages</button>
      </div>
    </div>
  `;
}

function renderHistory() {
  return `
    <div class="page">
      <div class="section-head">
        <h2>Notification Log</h2>
        <button class="text-btn" id="clearHistoryBtn">Clear</button>
      </div>
      ${state.history.length ? `
        <div class="panel">
          ${state.history.map((h) => {
            const dt = h.at ? new Date(h.at).toLocaleString() : '';
            return `
              <div class="list-row">
                <div class="grow">
                  <strong>${escapeHtml(h.title || 'Areesha reminder')}</strong>
                  <small>${escapeHtml(h.body || '')}${dt ? ` · ${escapeHtml(dt)}` : ''}</small>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `<div class="empty">Triggered notifications will appear here.</div>`}
    </div>
  `;
}

function renderSettings() {
  return `
    <div class="page">
      <div class="panel">
        <h3>Profile & Permissions</h3>
        <div class="field">
          <label>Name</label>
          <input type="text" id="profileNameInput" value="${escapeHtml(state.profileName || 'Areesha')}" />
        </div>
        <div class="form-row">
          <button class="btn secondary" id="saveProfileBtn">Save Name</button>
          <button class="btn" id="reqPermBtn">Check Permissions</button>
        </div>
      </div>

      <div class="panel">
        <h3>Appearance Theme</h3>
        <div class="theme-grid">
          ${Object.entries(THEMES).map(([key, t]) => `
            <button class="theme-option ${state.theme === key ? 'active' : ''}" data-theme="${key}">
              <div class="swatches">
                ${t.swatches.map((hex) => `<i style="background:${hex}"></i>`).join('')}
              </div>
              <b>${escapeHtml(t.name)}</b>
              <small>${escapeHtml(t.sub)}</small>
            </button>
          `).join('')}
        </div>
      </div>

      <div class="panel">
        <h3>Backup & Restore</h3>
        <div class="field">
          <label>Export / Import JSON Backup</label>
          <input type="text" id="backupBox" readonly value="${escapeHtml(JSON.stringify({
            profileName: state.profileName,
            theme: state.theme,
            prayers: state.prayers,
            activities: state.activities,
            customReminders: state.customReminders,
            weekdayMessages: state.weekdayMessages,
          }))}" />
        </div>
        <div class="form-row">
          <button class="btn secondary" id="copyBackupBtn">Copy Backup</button>
          <button class="btn outline" id="importBackupBtn">Import JSON</button>
        </div>
        <div class="field">
          <label>Paste Backup JSON to Restore</label>
          <input type="text" id="importBackupInput" placeholder="Paste saved JSON string here" />
        </div>
      </div>
    </div>
  `;
}

function renderModal() {
  if (!modal) return '';
  const item = modal.item;
  const selectedDays = new Set(Array.isArray(item.days) ? item.days : [0,1,2,3,4,5,6]);

  return `
    <div class="modal-backdrop" id="modalBackdrop">
      <div class="modal">
        <div class="modal-head">
          <h2>${escapeHtml(modal.heading)}</h2>
          <button class="close" id="closeModalBtn">×</button>
        </div>
        ${modal.type === 'custom' ? `
          <div class="field">
            <label>Title</label>
            <input type="text" id="modalTitle" value="${escapeHtml(item.title || '')}" placeholder="e.g. Quran revision" />
          </div>
        ` : ''}
        <div class="field">
          <label>Time (Manual)</label>
          <input type="time" id="modalTime" value="${escapeHtml(item.time || '')}" />
        </div>
        <div class="field">
          <label>Note (Optional)</label>
          <input type="text" id="modalNote" value="${escapeHtml(item.note || '')}" placeholder="Optional note" />
        </div>
        <div class="field">
          <label>Days</label>
          <div class="chips" id="modalDaysChips">
            ${DAYS.map((d, idx) => `
              <button type="button" class="chip ${selectedDays.has(idx) ? 'selected' : ''}" data-day="${idx}">${d}</button>
            `).join('')}
          </div>
        </div>
        <div class="field">
          <label>Alert Options</label>
          <div class="chips">
            <button type="button" class="chip ${item.enabled ? 'selected' : ''}" id="modalEnabledChip">Enabled</button>
            <button type="button" class="chip ${item.sound !== false ? 'selected' : ''}" id="modalSoundChip">Sound</button>
            <button type="button" class="chip ${item.vibrate !== false ? 'selected' : ''}" id="modalVibrateChip">Vibrate</button>
          </div>
        </div>
        <button class="btn full" id="saveModalBtn">Save Reminder</button>
      </div>
    </div>
  `;
}

function render() {
  applyTheme();
  const root = document.getElementById('app');
  if (!root) return;

  let bodyHtml = '';
  if (state.tab === 'home') bodyHtml = renderHome();
  else if (state.tab === 'schedule') bodyHtml = renderSchedule();
  else if (state.tab === 'history') bodyHtml = renderHistory();
  else if (state.tab === 'settings') bodyHtml = renderSettings();
  else bodyHtml = renderHome();

  root.innerHTML = `
    <header class="topbar">
      <div class="brand">
        <div class="brand-mark">A</div>
        <div>
          <div class="brand-name">Areesha</div>
          <div class="brand-sub">Personal Routine & Reminders</div>
        </div>
      </div>
      <button class="icon-btn" data-nav="settings" aria-label="Settings">⚙</button>
    </header>
    ${bodyHtml}
    <nav class="bottom-nav">
      <button class="nav-item ${state.tab === 'home' ? 'active' : ''}" data-nav="home"><span>⌂</span>Home</button>
      <button class="nav-item ${state.tab === 'schedule' ? 'active' : ''}" data-nav="schedule"><span>▦</span>Schedule</button>
      <button class="nav-item ${state.tab === 'history' ? 'active' : ''}" data-nav="history"><span>◷</span>History</button>
      <button class="nav-item ${state.tab === 'settings' ? 'active' : ''}" data-nav="settings"><span>⚙</span>Settings</button>
    </nav>
    ${renderModal()}
  `;

  bindEvents();
}

function bindEvents() {
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.tab = btn.getAttribute('data-nav');
      saveState();
      if (state.tab === 'history' && Capacitor.isNativePlatform()) {
        try {
          const hist = await NativeReminders.getHistory();
          if (hist && Array.isArray(hist.items)) {
            state.history = hist.items.slice(-100).reverse();
            saveState();
          }
        } catch {}
      }
      render();
    });
  });

  document.querySelectorAll('[data-edit-prayer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-prayer');
      const p = state.prayers.find((x) => x.id === id);
      if (!p) return;
      modal = { type: 'prayer', id, heading: `${p.name} Reminder`, item: structuredClone(p) };
      render();
    });
  });

  document.querySelectorAll('[data-toggle-activity]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-toggle-activity');
      const a = state.activities.find((x) => x.id === id);
      if (!a) return;
      if (!a.enabled && !a.time) {
        modal = { type: 'activity', id, heading: `${a.title} Reminder`, item: { ...structuredClone(a), enabled: true } };
        render();
        return;
      }
      a.enabled = !a.enabled;
      render();
      await syncAll(true);
    });
  });

  document.querySelectorAll('[data-edit-activity]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-activity');
      const a = state.activities.find((x) => x.id === id);
      if (!a) return;
      modal = { type: 'activity', id, heading: `${a.title} Reminder`, item: structuredClone(a) };
      render();
    });
  });

  document.querySelectorAll('[data-open-custom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      modal = {
        type: 'custom',
        id: null,
        heading: 'New Custom Reminder',
        item: {
          id: String(Date.now()),
          title: '',
          time: '',
          note: '',
          days: [0,1,2,3,4,5,6],
          enabled: true,
          sound: true,
          vibrate: true,
        },
      };
      render();
    });
  });

  document.querySelectorAll('[data-toggle-custom]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-toggle-custom');
      const c = state.customReminders.find((x) => x.id === id);
      if (!c) return;
      c.enabled = !c.enabled;
      render();
      await syncAll(true);
    });
  });

  document.querySelectorAll('[data-edit-custom]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-edit-custom');
      const c = state.customReminders.find((x) => x.id === id);
      if (!c) return;
      modal = { type: 'custom', id, heading: 'Edit Custom Reminder', item: structuredClone(c) };
      render();
    });
  });

  document.querySelectorAll('[data-del-custom]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-del-custom');
      state.customReminders = state.customReminders.filter((x) => x.id !== id);
      render();
      await syncAll(false);
      toast('Reminder deleted');
    });
  });

  const saveWeekdayMsgsBtn = document.getElementById('saveWeekdayMsgsBtn');
  if (saveWeekdayMsgsBtn) {
    saveWeekdayMsgsBtn.addEventListener('click', async () => {
      document.querySelectorAll('[data-weekday-msg]').forEach((inp) => {
        const idx = parseInt(inp.getAttribute('data-weekday-msg'), 10);
        if (!Number.isNaN(idx)) {
          state.weekdayMessages[idx] = inp.value;
        }
      });
      await syncAll(false);
      toast('Weekday messages saved');
    });
  }

  const clearHistoryBtn = document.getElementById('clearHistoryBtn');
  if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', () => {
      state.history = [];
      saveState();
      render();
      toast('History cleared');
    });
  }

  const saveProfileBtn = document.getElementById('saveProfileBtn');
  if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', async () => {
      const inp = document.getElementById('profileNameInput');
      state.profileName = (inp?.value || '').trim() || 'Areesha';
      await syncAll(false);
      toast('Profile updated');
      render();
    });
  }

  const reqPermBtn = document.getElementById('reqPermBtn');
  if (reqPermBtn) {
    reqPermBtn.addEventListener('click', async () => {
      if (!Capacitor.isNativePlatform()) {
        toast('Permissions apply on Android device');
        return;
      }
      try {
        const res = await NativeReminders.requestPermissions();
        toast(res?.granted ? 'Notifications enabled' : 'Check notification & alarm settings');
        await syncAll(false);
      } catch (e) {
        toast('Permission check failed: ' + (e?.message || String(e)));
      }
    });
  }

  document.querySelectorAll('[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-theme');
      if (THEMES[key]) {
        state.theme = key;
        saveState();
        render();
        toast(`Theme: ${THEMES[key].name}`);
      }
    });
  });

  const copyBackupBtn = document.getElementById('copyBackupBtn');
  if (copyBackupBtn) {
    copyBackupBtn.addEventListener('click', async () => {
      const box = document.getElementById('backupBox');
      const txt = box?.value || '';
      try {
        await navigator.clipboard.writeText(txt);
        toast('Backup copied');
      } catch {
        if (box) {
          box.focus();
          box.select();
        }
        toast('Select & copy from backup box');
      }
    });
  }

  const importBackupBtn = document.getElementById('importBackupBtn');
  if (importBackupBtn) {
    importBackupBtn.addEventListener('click', async () => {
      const inp = document.getElementById('importBackupInput');
      const raw = (inp?.value || '').trim();
      if (!raw) {
        toast('Paste backup JSON first');
        return;
      }
      try {
        const data = JSON.parse(raw);
        if (typeof data.profileName === 'string' && data.profileName.trim()) state.profileName = data.profileName.trim();
        if (typeof data.theme === 'string' && THEMES[data.theme]) state.theme = data.theme;
        if (Array.isArray(data.prayers) && data.prayers.length) state.prayers = data.prayers;
        if (Array.isArray(data.activities) && data.activities.length) state.activities = data.activities;
        if (Array.isArray(data.customReminders)) state.customReminders = data.customReminders;
        if (Array.isArray(data.weekdayMessages) && data.weekdayMessages.length === 7) state.weekdayMessages = data.weekdayMessages;
        await syncAll(false);
        render();
        toast('Backup restored');
      } catch {
        toast('Invalid backup JSON');
      }
    });
  }

  const closeModalBtn = document.getElementById('closeModalBtn');
  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => {
      modal = null;
      render();
    });
  }

  const modalBackdrop = document.getElementById('modalBackdrop');
  if (modalBackdrop) {
    modalBackdrop.addEventListener('click', (e) => {
      if (e.target === modalBackdrop) {
        modal = null;
        render();
      }
    });
  }

  document.querySelectorAll('#modalDaysChips .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      chip.classList.toggle('selected');
    });
  });

  const modalEnabledChip = document.getElementById('modalEnabledChip');
  if (modalEnabledChip) modalEnabledChip.addEventListener('click', () => modalEnabledChip.classList.toggle('selected'));

  const modalSoundChip = document.getElementById('modalSoundChip');
  if (modalSoundChip) modalSoundChip.addEventListener('click', () => modalSoundChip.classList.toggle('selected'));

  const modalVibrateChip = document.getElementById('modalVibrateChip');
  if (modalVibrateChip) modalVibrateChip.addEventListener('click', () => modalVibrateChip.classList.toggle('selected'));

  const saveModalBtn = document.getElementById('saveModalBtn');
  if (saveModalBtn && modal) {
    saveModalBtn.addEventListener('click', async () => {
      const timeVal = (document.getElementById('modalTime')?.value || '').trim();
      const noteVal = (document.getElementById('modalNote')?.value || '').trim();
      const daysVal = Array.from(document.querySelectorAll('#modalDaysChips .chip.selected'))
        .map((el) => parseInt(el.getAttribute('data-day'), 10))
        .filter((n) => !Number.isNaN(n));
      const enabledVal = !!document.getElementById('modalEnabledChip')?.classList.contains('selected');
      const soundVal = !!document.getElementById('modalSoundChip')?.classList.contains('selected');
      const vibrateVal = !!document.getElementById('modalVibrateChip')?.classList.contains('selected');

      if (modal.type === 'custom') {
        const titleVal = (document.getElementById('modalTitle')?.value || '').trim();
        if (!titleVal) {
          toast('Enter reminder title');
          return;
        }
        const entry = {
          id: modal.item.id || String(Date.now()),
          title: titleVal,
          time: timeVal,
          note: noteVal,
          days: daysVal,
          enabled: enabledVal && !!timeVal,
          sound: soundVal,
          vibrate: vibrateVal,
        };
        const idx = state.customReminders.findIndex((x) => x.id === entry.id);
        if (idx >= 0) state.customReminders[idx] = entry;
        else state.customReminders.push(entry);
      } else if (modal.type === 'prayer') {
        const idx = state.prayers.findIndex((x) => x.id === modal.id);
        if (idx >= 0) {
          state.prayers[idx] = {
            ...state.prayers[idx],
            time: timeVal,
            note: noteVal,
            days: daysVal,
            enabled: enabledVal && !!timeVal,
            sound: soundVal,
            vibrate: vibrateVal,
          };
        }
      } else if (modal.type === 'activity') {
        const idx = state.activities.findIndex((x) => x.id === modal.id);
        if (idx >= 0) {
          state.activities[idx] = {
            ...state.activities[idx],
            time: timeVal,
            note: noteVal,
            days: daysVal,
            enabled: enabledVal && !!timeVal,
            sound: soundVal,
            vibrate: vibrateVal,
          };
        }
      }

      modal = null;
      render();
      await syncAll(true);
      toast('Reminder saved');
    });
  }
}

render();
syncAll(false);
