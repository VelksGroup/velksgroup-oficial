import { useState } from 'react';
import { ArrowUpRight, CalendarClock, Check, Contact, FileText, Image, Layers3, MapPin, Package, PanelsTopLeft, Shirt, Store, Tags } from 'lucide-react';
import { formatLocale, whatsappUrl, type Locale } from './international';
import { previewWhatsApp } from './projectBrief';
import { WhatsAppMark } from './WhatsAppMark';
import type { ProductId } from './productContent';
import { microConversionCopy } from './microConversionCopy';

const materials = ['businessCard', 'flyer', 'apparelEnquiry', 'banner', 'other', 'multiple', 'undecided'] as const satisfies readonly (ProductId | 'other' | 'multiple' | 'undecided')[];
const materialIcons = [Contact, FileText, Shirt, PanelsTopLeft, Package, Layers3, Tags] as const;
const channels = ['Instagram', 'Facebook', 'TikTok', 'LinkedIn', 'X', 'YouTube'] as const;
const channelMarks: Record<(typeof channels)[number], string> = {
  Instagram:'instagram.svg', Facebook:'facebook.svg', TikTok:'tiktok.svg', LinkedIn:'linkedin.png', X:'x.svg', YouTube:'youtube.svg',
};
const profileDetails = {
  'pt-PT':['Fotografias','Serviços','Informações e horários'],
  en:['Photos','Services','Information and hours'],
  fr:['Photos','Services','Informations et horaires'],
  es:['Fotos','Servicios','Información y horarios'],
} as const;
const profileIcons = [Image, Tags, CalendarClock] as const;

export function CommercialWhatsApp({ label, message }: { label: string; message: string }) {
  const href = whatsappUrl(previewWhatsApp, message);
  return href && <a className="phoenix-whatsapp commercial-whatsapp" href={href} target="_blank" rel="noopener noreferrer">
    <WhatsAppMark size={20} />{label}<ArrowUpRight size={17} aria-hidden="true" />
  </a>;
}

function MoneyField({ label, value, onChange }: { label: string; value: string; onChange: (value:string)=>void }) {
  return <label className="commercial-field commercial-budget"><span>{label} (€)</span>
    <input name="commercial-budget" type="number" inputMode="decimal" min="0" step="0.01" value={value} onChange={event => onChange(event.target.value)}/>
  </label>;
}

function formatAmount(value:string, locale:Locale, currency=false) {
  const number = Number(value);
  if (!value || !Number.isFinite(number) || number < 0 || (!currency && (!Number.isInteger(number) || number===0))) {
    return microConversionCopy[locale].empty;
  }
  return new Intl.NumberFormat(formatLocale(locale), currency ? { style:'currency', currency:'EUR' } : {}).format(number);
}

export function BrandMicroConversion({ locale }: { locale:Locale }) {
  const { brand:copy, empty } = microConversionCopy[locale];
  const [material, setMaterial] = useState<(typeof materials)[number] | ''>('');
  const [other, setOther] = useState('');
  const [quantity, setQuantity] = useState('');
  const [budget, setBudget] = useState('');
  const label = material ? copy.materials[materials.indexOf(material)] : undefined;
  const selected = material==='other' && other.trim() ? label + ' — ' + other.trim() : label ?? empty;
  const message = [
    copy.message, '',
    copy.material + ': ' + selected,
    copy.quantity + ': ' + formatAmount(quantity,locale),
    copy.budget + ': ' + formatAmount(budget,locale,true),
  ].join('\n');
  return <section className="commercial-micro" aria-labelledby="brand-proposal-title" data-micro="brand">
    <h3 id="brand-proposal-title">{copy.title}</h3>
    <p>{copy.body}</p>
    <fieldset className="commercial-choice-set material-choice">
      <legend>{copy.material}</legend>
      <div className="commercial-options">
        {materials.map((id,index)=>{
          const Icon = materialIcons[index];
          return <label className="commercial-option material-option" key={id}>
            <input type="radio" name="brand-material" value={id} checked={material===id} onChange={()=>setMaterial(id)}/>
            <Icon className="material-art" size={36} aria-hidden="true" />
            <span>{copy.materials[index]}</span><Check className="commercial-option-check" size={15} aria-hidden="true" />
          </label>;
        })}
        <label className="commercial-option material-unset">
          <input type="radio" name="brand-material" value="" checked={material===''} onChange={()=>setMaterial('')}/>
          <span>{empty}</span><Check className="commercial-option-check" size={15} aria-hidden="true" />
        </label>
      </div>
    </fieldset>
    <div className="commercial-fields">
      {material==='other' && <label className="commercial-field"><span>{copy.other}</span>
        <input name="brand-other" type="text" value={other} maxLength={180} onChange={event=>setOther(event.target.value)}/>
      </label>}
      <label className="commercial-field"><span>{copy.quantity}</span>
        <input name="brand-quantity" type="number" inputMode="numeric" min="1" step="1" value={quantity} onChange={event=>setQuantity(event.target.value)}/>
      </label>
      <MoneyField label={copy.budget} value={budget} onChange={setBudget}/>
    </div>
    <CommercialWhatsApp label={copy.cta} message={message}/>
  </section>;
}

export function ProfileMicroConversion({ locale }: { locale:Locale }) {
  const { profile:copy } = microConversionCopy[locale];
  const [detail, setDetail] = useState(0);
  const labels = profileDetails[locale];
  const ActiveIcon = profileIcons[detail];
  return <section className="commercial-micro profile-care" aria-labelledby="profile-monthly-title" data-micro="profile">
    <div className="profile-care-copy">
      <h3 id="profile-monthly-title">{copy.title}</h3>
      <p>{copy.body} {copy.setup}</p>
      <CommercialWhatsApp label={copy.cta} message={copy.message}/>
    </div>
    <div className="profile-care-visual" data-detail={detail}>
      <div className="profile-care-art" aria-hidden="true">
        <svg className="profile-care-route" viewBox="0 0 440 210" fill="none">
          <path d="M-20 182L93 50L171 74L235 9M71 220L148 130L254 160L428-10M211 220L291 192L446 67M265-5L360 101L439 126M-5 130L398 213" />
          <path className="profile-care-trace" d="M15 208L93 50L171 74L254 160L421 23" />
        </svg>
        <span className="profile-care-pin"><MapPin size={22}/></span>
        <div className="profile-care-sheet">
          <Store size={22} />
          <span className="profile-care-emphasis" key={detail}><ActiveIcon size={42} strokeWidth={1.4}/></span>
          <i/><i/><i/>
        </div>
      </div>
      <div className="profile-care-options" role="group" aria-label={copy.title}>
        {labels.map((label,index)=>{
          const Icon=profileIcons[index];
          return <button type="button" key={label} aria-pressed={index===detail} onClick={()=>setDetail(index)}>
            <Icon size={17} aria-hidden="true" />{label}
          </button>;
        })}
      </div>
    </div>
  </section>;
}

export function SocialMicroConversion({ locale }: { locale:Locale }) {
  const { social:copy, empty } = microConversionCopy[locale];
  const [selected, setSelected] = useState<string[]>([]);
  const [frequency, setFrequency] = useState('');
  const [other, setOther] = useState('');
  const [distribution, setDistribution] = useState('');
  const [budget, setBudget] = useState('');
  const frequencyText = frequency==='' ? empty : copy.frequencies[Number(frequency)];
  const message = [
    copy.message, '',
    copy.channels + ': ' + (channels.filter(channel=>selected.includes(channel)).join(', ') || empty),
    copy.frequency + ': ' + (frequency==='4' && other.trim() ? frequencyText + ' — ' + other.trim() : frequencyText),
    copy.distribution + ': ' + (distribution==='' ? empty : copy.distributions[Number(distribution)]),
    copy.messageBudget + ': ' + formatAmount(budget,locale,true),
  ].join('\n');
  return <section className="commercial-micro" aria-labelledby="social-proposal-title" data-micro="social">
    <h3 id="social-proposal-title">{copy.title}</h3>
    <fieldset className="commercial-choice-set commercial-channels">
      <legend>{copy.channels}</legend>
      <div className="commercial-options">{channels.map(channel=><label className="commercial-option channel-option" key={channel}>
        <input type="checkbox" value={channel} checked={selected.includes(channel)} onChange={event=>{
          const checked = event.target.checked;
          setSelected(current=>checked ? [...current,channel] : current.filter(item=>item!==channel));
        }}/>
        <span className="channel-mark"><img width="32" height="32" src={'/rebranding/social-marks/'+channelMarks[channel]} alt="" /></span>
        <span>{channel}</span><Check className="commercial-option-check" size={15} aria-hidden="true" />
      </label>)}</div>
    </fieldset>
    <fieldset className="commercial-choice-set social-frequency">
      <legend>{copy.frequency}</legend>
      <div className="commercial-options">
        {[...copy.frequencies,empty].map((label,index)=>{
          const value=index===copy.frequencies.length ? '' : String(index);
          return <label className="commercial-option frequency-option" key={label}>
            <input type="radio" name="social-frequency" value={value} checked={frequency===value} onChange={()=>setFrequency(value)} />
            <span>{label}</span><Check className="commercial-option-check" size={15} aria-hidden="true" />
          </label>;
        })}
      </div>
    </fieldset>
    <div className="commercial-fields">
      {frequency==='4' && <label className="commercial-field"><span>{copy.other}</span>
        <input name="social-other" type="text" value={other} maxLength={180} onChange={event=>setOther(event.target.value)}/>
      </label>}
      <label className="commercial-field"><span>{copy.distribution}</span>
        <select name="social-distribution" value={distribution} onChange={event=>setDistribution(event.target.value)}>
          <option value="">{empty}</option>
          {copy.distributions.map((label,index)=><option key={label} value={index}>{label}</option>)}
        </select>
      </label>
      <MoneyField label={copy.budget} value={budget} onChange={setBudget}/>
    </div>
    <CommercialWhatsApp label={copy.cta} message={message}/>
  </section>;
}
