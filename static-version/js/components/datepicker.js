/* DatePicker: native <input type="date"> (accessible, mobile-native picker)
   with a branded, formatted display layer. */
const fmt = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const isoToday = (offset = 0) => {
  const d = new Date(); d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const formatISO = (iso) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return fmt.format(new Date(y, m - 1, d));
};

export function initDatePicker(root) {
  const input = root.querySelector('input[type="date"]');
  const display = root.querySelector('[data-date-display]');
  if (!input || root.dataset.ready) return;
  root.dataset.ready = '1';
  const optional = root.hasAttribute('data-optional');
  input.min = isoToday();
  if (!optional && !input.value) input.value = isoToday();
  const paint = () => {
    display.textContent = input.value ? formatISO(input.value) : (optional ? 'Add return' : 'Select date');
    display.classList.toggle('is-empty', !input.value);
  };
  input.addEventListener('input', paint);
  input.addEventListener('change', paint);
  input.addEventListener('click', () => { try { input.showPicker?.(); } catch (e) { /* not allowed in some frames */ } });
  input.addEventListener('keydown', (e) => {
    if (e.key === ' ' && input.showPicker) { e.preventDefault(); try { input.showPicker(); } catch (err) {} }
  });
  paint();
  return { input, paint };
}
