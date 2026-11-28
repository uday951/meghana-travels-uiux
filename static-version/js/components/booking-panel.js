/* BookingPanel: tabs (search / manage / track), swap, route chips, search
   submit, and a shared trip state that keeps every search form in sync
   (hero panel, final CTA bar, mobile sheet) and survives reloads. */
import { initCombobox } from './combobox.js';
import { initDatePicker, formatISO } from './datepicker.js';
import { CITIES, LINKS } from '../config.js';

const KEY = 'mt-trip';
const listeners = new Set();
let trip = { from: '', to: '', date: '', ret: '' };
try { Object.assign(trip, JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch (e) {}

export const getTrip = () => ({ ...trip });
export const onTrip = (fn) => { listeners.add(fn); fn(getTrip()); };
export function setTrip(patch, source) {
  trip = { ...trip, ...patch };
  try { sessionStorage.setItem(KEY, JSON.stringify(trip)); } catch (e) {}
  listeners.forEach((fn) => fn(getTrip(), source));
}
const known = (v) => CITIES.some(([c]) => c.toLowerCase() === String(v).trim().toLowerCase());

/* WAI-ARIA tabs with automatic activation */
export function initTabs(root) {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  if (!tabs.length) return null;
  const panels = tabs.map((t) => root.querySelector(`#${t.getAttribute('aria-controls')}`));
  const select = (i, focus = true) => {
    tabs.forEach((t, j) => {
      const on = i === j;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i, false));
    t.addEventListener('keydown', (e) => {
      const k = e.key;
      let n = null;
      if (k === 'ArrowRight') n = (i + 1) % tabs.length;
      if (k === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
      if (k === 'Home') n = 0;
      if (k === 'End') n = tabs.length - 1;
      if (n !== null) { e.preventDefault(); select(n); }
    });
  });
  select(tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'), false);
  return { select: (name) => select(tabs.findIndex((t) => t.dataset.tab === name), false), tabs, panels };
}

/* One search form (hero panel, CTA bar, or sheet clone) */
export function initSearchForm(form) {
  if (form.dataset.ready) return;
  form.dataset.ready = '1';
  form.querySelectorAll('[data-combobox]').forEach(initCombobox);
  const pickers = [...form.querySelectorAll('[data-datepicker]')].map(initDatePicker);
  const from = form.querySelector('input[name="from"]');
  const to = form.querySelector('input[name="to"]');
  const date = form.querySelector('input[name="date"]');
  const ret = form.querySelector('input[name="return"]');
  const status = form.querySelector('[data-booking-status]');

  const push = () => setTrip({ from: from.value, to: to.value, date: date.value, ret: ret ? ret.value : trip.ret }, form);
  [from, to].forEach((el) => el.addEventListener('change', push));
  [date, ret].filter(Boolean).forEach((el) => el.addEventListener('change', () => {
    if (ret && date.value) { ret.min = date.value; if (ret.value && ret.value < date.value) { ret.value = ''; } }
    push();
  }));
  onTrip((t, source) => {
    if (source === form) return;
    from.value = t.from; to.value = t.to;
    if (t.date && t.date >= date.min) date.value = t.date;
    if (ret) ret.value = t.ret && t.ret >= (date.value || '') ? t.ret : '';
    pickers.forEach((p) => p && p.paint());
  });

  form.querySelector('[data-swap]')?.addEventListener('click', (e) => {
    [from.value, to.value] = [to.value, from.value];
    e.currentTarget.classList.toggle('is-swapped');
    push();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.classList.remove('is-error');
    const problems = [];
    if (!known(from.value)) problems.push('a city to leave from');
    if (!known(to.value)) problems.push('a destination');
    if (from.value && from.value.trim().toLowerCase() === to.value.trim().toLowerCase()) problems.push('two different cities');
    if (!date.value) problems.push('a journey date');
    if (problems.length) {
      status.classList.add('is-error');
      status.textContent = `Please choose ${problems.join(', ')}.`;
      (known(from.value) ? (known(to.value) ? date : to) : from).focus();
      return;
    }
    push();
    // Integration point: hand off to the live booking engine (see README "Booking engine").
    status.innerHTML = `Showing buses for <b>${from.value} → ${to.value}</b> on ${formatISO(date.value)}${ret && ret.value ? `, returning ${formatISO(ret.value)}` : ''}. <a href="${LINKS.booking}">Continue to seat selection</a>`;
  });
}

export function initBookingPanel(panel) {
  const tabs = initTabs(panel);
  panel.querySelectorAll('[data-search-form]').forEach(initSearchForm);
  // Hidden panels are visible without JS (stacked); hide them now that tabs work
  panel.querySelectorAll('[data-tabpanel-default-hidden]').forEach((p) => { p.hidden = true; });
  if (tabs) tabs.select(tabs.tabs.find((t) => t.getAttribute('aria-selected') === 'true').dataset.tab);
  return tabs;
}

/* Quick route chips + footer route links fill the search panel */
export function initRouteChips(scope, onPick) {
  scope.addEventListener('click', (e) => {
    const b = e.target.closest('[data-route]');
    if (!b) return;
    e.preventDefault();
    const [from, to] = b.dataset.route.split('|');
    setTrip({ from, to }, null);
    document.querySelectorAll('.chip[data-route]').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    onPick?.(b);
  });
}

/* Split-flap clock: flips to the next departure once (no live announcements) */
export function initFlap(el, time, animate) {
  if (!el) return;
  const digits = [...el.querySelectorAll('.flap__d')];
  const target = time.replace(':', '').split('');
  if (!animate) { digits.forEach((d, i) => { d.textContent = target[i]; }); return; }
  digits.forEach((d, i) => {
    let n = 0;
    const steps = 3 + i * 2;
    const tick = () => {
      d.classList.remove('is-flipping'); void d.offsetWidth; d.classList.add('is-flipping');
      setTimeout(() => {
        d.textContent = n >= steps ? target[i] : String((Number(target[i]) + steps - n) % 10);
        if (++n <= steps) setTimeout(tick, 90);
      }, 200);
    };
    setTimeout(tick, 400 + i * 80);
  });
}
