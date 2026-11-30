import { useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Locale } from './messages';
import { formatProjectDate, localISODate, projectDateLocale } from './projectBrief';

type Props = {
  locale: Locale;
  value: string;
  today: string;
  label: string;
  hint: string;
  previous: string;
  next: string;
  clear: string;
  error: string;
  onChange: (date: string) => void;
  onInvalid: (invalid: boolean) => void;
};

export function ProjectDatePicker({ locale, value, today, label, hint, previous, next, clear, error, onChange, onInvalid }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [month, setMonth] = useState(() => (value > today ? value : today).slice(0, 7));
  const first = new Date(month + '-01T12:00:00');
  const adjacent = (delta: number) => localISODate(new Date(first.getFullYear(), first.getMonth() + delta, 1, 12)).slice(0, 7);
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const monthLabel = new Intl.DateTimeFormat(projectDateLocale(locale), { month: 'long', year: 'numeric' }).format(first);
  const weekday = new Intl.DateTimeFormat(projectDateLocale(locale), { weekday: 'short' });

  return <div className="project-date">
    <button type="button" className="project-date-toggle" aria-expanded={expanded} aria-controls="project-calendar"
      aria-describedby="project-date-hint" onClick={() => setExpanded(!expanded)}>
      <CalendarDays size={17} aria-hidden="true" /><span>{value && !error ? formatProjectDate(locale, value) : label}</span>
    </button>
    <p id="project-date-hint" className="project-hint">{hint}</p>
    <div id="project-calendar" className="project-calendar" hidden={!expanded}>
      <div className="project-calendar-nav">
        <button type="button" aria-label={previous} disabled={month <= today.slice(0, 7)} onClick={() => setMonth(adjacent(-1))}><ChevronLeft size={17} aria-hidden="true" /></button>
        <span aria-live="polite">{monthLabel}</span>
        <button type="button" aria-label={next} disabled={month === '9999-12'} onClick={() => setMonth(adjacent(1))}><ChevronRight size={17} aria-hidden="true" /></button>
      </div>
      <div className="project-calendar-days" role="group" aria-label={monthLabel}>
        {Array.from({ length: 7 }, (_, i) => <span key={i} aria-hidden="true">{weekday.format(new Date(2024, 0, 1 + i, 12))}</span>)}
        {Array.from({ length: offset }, (_, i) => <span key={'empty-' + i} aria-hidden="true" />)}
        {Array.from({ length: days }, (_, i) => {
          const date = month + '-' + String(i + 1).padStart(2, '0');
          return <button key={date} type="button" disabled={date < today}
            aria-label={formatProjectDate(locale, date)} aria-current={date === today ? 'date' : undefined}
            aria-pressed={date === value} onClick={() => { onInvalid(false); onChange(date); }}>{i + 1}</button>;
        })}
      </div>
      <div className="project-calendar-entry">
        <input aria-label={label} aria-describedby="project-date-hint" lang={projectDateLocale(locale)} type="date" min={today} max="9999-12-31" value={value} aria-invalid={!!error}
          onChange={event => {
            const input = event.currentTarget;
            const invalid = !input.validity.valid;
            onInvalid(invalid);
            onChange(input.value);
            if (!invalid && input.value) setMonth(input.value.slice(0, 7));
          }} />
        {(value || error) && <button className="project-more" type="button" onClick={() => { onInvalid(false); onChange(''); }}>{clear}</button>}
      </div>
    </div>
    {error && <p className="project-error" role="alert">{error}</p>}
  </div>;
}
