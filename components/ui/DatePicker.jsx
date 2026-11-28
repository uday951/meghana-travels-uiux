'use client';
/* DatePicker: native <input type="date"> (accessible, mobile-native picker)
   with a branded, formatted display layer once JS is running. */
import { formatISO } from '@/lib/hooks';
import { Icon } from '@/components/Icons';

export default function DatePicker({ id, name, value, onChange, min, optional = false, mounted }) {
  const text = value ? formatISO(value) : optional ? 'Add return' : 'Select date';
  const open = (e) => { try { e.currentTarget.showPicker?.(); } catch (err) { /* blocked in some frames */ } };
  return (
    <div className="datepicker">
      <input id={id} name={name} type="date" className="field__input" required={!optional}
        min={mounted ? min : undefined} value={value} onChange={(e) => onChange(e.target.value)}
        onClick={open} onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); open(e); } }} />
      {mounted && <span className={`datepicker__display${value ? '' : ' is-empty'}`} aria-hidden="true">{text}</span>}
      <Icon name="calendar" className="icon datepicker__icon" />
    </div>
  );
}
