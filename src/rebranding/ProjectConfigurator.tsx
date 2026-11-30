import { useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import { ArrowUpRight, Check, Minus, Plus, X } from 'lucide-react';
import {
  budgetAmounts, budgetLabel, digitalOptions, initialBudgetIndex, localISODate, optionLabel, physicalOptions,
  previewWhatsApp, projectCopy, projectIntents, projectMessage,
  whatsappUrl, type ProjectContext, type ProjectIntent, type ProjectOption,
} from './projectBrief';
import type { Locale } from './messages';
import { ProjectDatePicker } from './ProjectDatePicker';
import { WhatsAppMark } from './WhatsAppMark';
import { conversionCopy } from './conversionCopy';
import { supplyMode } from './studioModel';
import { getProductShowroom } from './productContent';
import { studioCopy } from './studioCopy';
import type { OrderDraft } from './studioModel';
import './projectConfigurator.css';

type Props = {
  locale: Locale;
  open: boolean;
  choices: ProjectOption[];
  setChoices: (choices: ProjectOption[]) => void;
  onClose: () => void;
  studioDraft: OrderDraft | null;
  projectContext: ProjectContext | null;
  clearStudioDraft: () => void;
};

const digitalPrimary: readonly ProjectOption[] = ['web','ecommerce','brand','receptionist','paid'];
const physicalPrimary: readonly ProjectOption[] = ['nfc','apparel','stationery','vehicle'];

export function ProjectConfigurator({ locale, open, choices, setChoices, onClose, studioDraft, projectContext, clearStudioDraft }: Props) {
  const c = projectCopy[locale];
  const ui = conversionCopy[locale];
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const send = useRef<HTMLButtonElement>(null);
  const clearButton = useRef<HTMLButtonElement>(null);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [intent, setIntent] = useState<ProjectIntent>('project');
  const [dates, setDates] = useState({ meeting: '', project: '' });
  const [invalidDate, setInvalidDate] = useState(false);
  const [budgetIndex, setBudgetIndex] = useState(initialBudgetIndex);
  const [calendarKey, setCalendarKey] = useState(0);
  const [expandedDigital, setExpandedDigital] = useState(false);
  const [expandedPhysical, setExpandedPhysical] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);
  const [draft, setDraft] = useState('');
  const [chooseDate, dateHint, previousMonth, nextMonth, clearDate] = ui.calendar;
  const today = localISODate();
  const date = dates[intent];
  const dateInvalid = invalidDate || (!!date && date < today);
  const amount = budgetAmounts[budgetIndex];
  const contextDetail = projectContext && choices.includes(projectContext.option) ? projectContext.detail(locale) : '';
  const studio = studioCopy[locale];
  const selectedProduct = studioDraft && getProductShowroom(locale).products.find(item => item.id === studioDraft.productId);
  const specifications = studioDraft && selectedProduct ? [
    studio.choose + ': ' + selectedProduct.title,
    supplyMode(selectedProduct) === 'DESIGN_ONLY' ? studio.modes[2] : '',
    studioDraft.quantity ? studio.quantity + ': ' + studioDraft.quantity : '',
    studioDraft.customization ? studio.artwork + ' · ' + studio.x + ' ' + studioDraft.customization.x + '% · ' +
      studio.y + ' ' + studioDraft.customization.y + '% · ' + studio.scale + ' ' + studioDraft.customization.scale + '%' : '',
    studioDraft.notes.trim(),
  ].filter(Boolean).join('\n') : '';

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node || !open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    const viewport = window.visualViewport;
    const measure = () => {
      node.style.setProperty('--sheet-viewport', (viewport?.height ?? innerHeight) + 'px');
      node.style.setProperty('--sheet-bottom', Math.max(0, innerHeight - ((viewport?.height ?? innerHeight) + (viewport?.offsetTop ?? 0))) + 'px');
    };
    measure();
    node.showModal();
    root.style.overflow = 'hidden';
    if (body.current) body.current.scrollTop = 0;
    close.current?.focus({ preventScroll:true });
    viewport?.addEventListener('resize', measure);
    viewport?.addEventListener('scroll', measure);
    return () => {
      node.close();
      root.style.overflow = previous;
      viewport?.removeEventListener('resize', measure);
      viewport?.removeEventListener('scroll', measure);
    };
  }, [open]);


  const missing = !choices.length ? c.interestError : !name.trim() ? c.nameError : dateInvalid ? c.dateError : null;

  function closeSheet() {
    setDraft('');
    setCalendarKey(key => key + 1);
    setInvalidDate(false);
    onClose();
  }

  function edit() { setDraft(''); }

  function clear() {
    setChoices([]);
    clearStudioDraft();
    setName('');
    setNotes('');
    setIntent('project');
    setDates({ meeting: '', project: '' });
    setInvalidDate(false);
    setBudgetIndex(initialBudgetIndex);
    setCalendarKey(key => key + 1);
    setNameTouched(false);
    setExpandedDigital(false);
    setExpandedPhysical(false);
    setShowNotes(false);
    edit();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (missing || (date && date < localISODate()) || !Number.isFinite(amount)) return;
    const message = projectMessage(locale, name, [contextDetail, specifications, notes.trim()].filter(Boolean).join('\n'), choices, intent, date, amount);
    const link = whatsappUrl(previewWhatsApp,message);
    if (link) window.open(link,'_blank','noopener,noreferrer');
    else {
      setDraft(message);
      requestAnimationFrame(() => result.current?.focus());
    }
  }

  function options(key: string, ids: readonly ProjectOption[], primary: readonly ProjectOption[], title: string, expanded: boolean, toggle: () => void) {
    const count = ids.filter(id => choices.includes(id)).length;
    const visible = expanded ? [...primary, ...ids.filter(id => !primary.includes(id))] : primary;
    return <fieldset className="project-options">
      <legend>{title} <span className="project-option-count" aria-live="polite">{count} {count===1 ? ui.singular : ui.selected}</span></legend>
      <div className="project-chips" id={key}>
        {visible.map(id => <label className="project-chip" key={id}>
          <input type="checkbox" value={id} checked={choices.includes(id)} onChange={() => {
              setChoices(choices.includes(id) ? choices.filter(value => value !== id) : [...choices,id]);
              edit();
            }} />
          <span><Check size={13} aria-hidden="true" />{ui.short[id] ?? optionLabel(c,id)}</span>
        </label>)}
      </div>
      <button type="button" className="project-more" aria-expanded={expanded} aria-controls={key} onClick={toggle}>
        {expanded ? <Minus size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />}{expanded ? ui.less : ui.more}
      </button>
    </fieldset>;
  }

  return <dialog ref={dialog} id="project-configurator" className="project-dialog" aria-labelledby="project-title"
    onCancel={event => { event.preventDefault(); closeSheet(); }}
    onKeyDown={event => {
      if (event.key !== 'Tab') return;
      const last = send.current?.disabled ? clearButton.current : send.current;
      if (event.shiftKey && document.activeElement === close.current) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        close.current?.focus();
      }
    }}
    onClick={event => { if (event.target === event.currentTarget) closeSheet(); }}>
    <form noValidate onSubmit={submit} className="project-form" onClick={event => event.stopPropagation()}>
      <header className="project-dialog-header">
        <h2 id="project-title"><WhatsAppMark size={22} />{c.open}</h2>
        <button ref={close} type="button" className="project-close" aria-label={c.close} onClick={closeSheet}><X size={21} aria-hidden="true" /></button>
      </header>
      <div className="project-form-body" ref={body}>
        {contextDetail && <p className="project-mode-summary">{contextDetail}</p>}
        {options('project-digital',digitalOptions,digitalPrimary,c.digital,expandedDigital,()=>setExpandedDigital(!expandedDigital))}
        {options('project-physical',physicalOptions,physicalPrimary,c.physical,expandedPhysical,()=>setExpandedPhysical(!expandedPhysical))}
        <fieldset className="project-options">
          <legend>{c.timing}</legend>
          <div className="project-chips project-segmented">
            {projectIntents.map(id => <label className="project-chip" key={id}>
              <input type="radio" name="project-intent" value={id} checked={intent === id}
                onChange={() => { setIntent(id); setInvalidDate(false); edit(); }} />
              <span>{c.intents[id]}</span>
            </label>)}
          </div>
          <div key={intent + calendarKey}>
            <ProjectDatePicker locale={locale} value={date} today={today} label={chooseDate} hint={dateHint}
              previous={previousMonth} next={nextMonth} clear={clearDate} error={dateInvalid ? c.dateError : ''}
              onChange={value => { setDates(current => ({ ...current, [intent]: value })); edit(); }} onInvalid={setInvalidDate} />
          </div>
        </fieldset>
        <fieldset className="project-options">
          <legend>{c.budget}</legend>
          <div className="project-range">
            <output htmlFor="project-budget">{budgetLabel(locale, amount)}</output>
            <input id="project-budget" type="range"
              style={{ '--range-progress': (budgetIndex / (budgetAmounts.length - 1) * 100) + '%' } as CSSProperties}
              aria-label={c.budget} aria-valuetext={budgetLabel(locale, amount)} aria-describedby="project-budget-hint"
              min={0} max={budgetAmounts.length - 1} step={1} value={budgetIndex}
              onChange={event => { setBudgetIndex(event.currentTarget.valueAsNumber); edit(); }} />
            <div className="project-range-limits"><span>{budgetLabel(locale, budgetAmounts[0])}</span><span>{budgetLabel(locale, budgetAmounts[budgetAmounts.length - 1])}</span></div>
            <p id="project-budget-hint" className="project-hint">{c.budgetHint}</p>
          </div>
        </fieldset>
        <div className="project-fields">
          <label><span>{c.name} <small>({c.required})</small></span><input name="project-name" required maxLength={100} value={name}
            aria-invalid={nameTouched && !name.trim()} aria-describedby={nameTouched && !name.trim() ? 'project-name-error' : undefined}
            onBlur={()=>setNameTouched(true)} onChange={event=>{setName(event.target.value); edit();}} /></label>
          {nameTouched && !name.trim() && <p id="project-name-error" className="project-error">{c.nameError}</p>}
          <button type="button" className="project-more" aria-expanded={showNotes} aria-controls="project-extra-notes" onClick={()=>setShowNotes(!showNotes)}>
            {showNotes ? <Minus size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />}{showNotes ? ui.hideNotes : ui.notes}
          </button>
          <label id="project-extra-notes" hidden={!showNotes}>{c.notes}<textarea name="project-notes" rows={2} maxLength={700} value={notes} onChange={event=>{setNotes(event.target.value); edit();}} /></label>
        </div>
        {specifications && <div className="project-result project-studio-spec">
          <h3>{studio.summary}</h3><pre>{specifications}</pre>
          <button className="project-clear" type="button" onClick={() => { clearStudioDraft(); edit(); }}>{studio.removeSummary}</button>
        </div>}
        {draft && <div className="project-result">
          <h3 ref={result} tabIndex={-1}>{c.messageTitle}</h3>
          <p role="status">{c.demo}</p>
          <pre>{draft}</pre>
        </div>}
      </div>
      <div className="project-submit-area">
        <div className="project-submit-meta"><span id="project-readiness" role="status">{missing ?? ui.ready}</span><button ref={clearButton} type="button" className="project-clear" onClick={clear}>{ui.clear}</button></div>
        <button ref={send} className="project-submit" data-whatsapp={previewWhatsApp ? "" : undefined} type="submit" disabled={!!missing} aria-describedby="project-readiness project-external"><WhatsAppMark />{c.submit}<ArrowUpRight size={17} aria-hidden="true" /></button>
        <p id="project-external">{c.external}</p>
      </div>
    </form>
  </dialog>;
}
