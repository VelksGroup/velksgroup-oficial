import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Image as ImageIcon } from 'lucide-react';
import type { Locale } from './messages';
import { getProductShowroom } from './productContent';
import type { OpenProject } from './projectBrief';
import { studioCopy } from './studioCopy';
import { productInterest, readArtwork, supplyMode, type ArtworkReference, type Customization, type OrderDraft } from './studioModel';
import { localizedPath } from './routes';
import './customStudio.css';

const initialPosition: Customization = { x: 50, y: 50, scale: 28 };
const modeIndex = { POD_CANDIDATE: 0, SUPPLIER_QUOTE: 1, DESIGN_ONLY: 2 } as const;

export function CustomStudio({ locale, openProject }: { locale: Locale; openProject: OpenProject }) {
  const c = studioCopy[locale];
  const { products } = getProductShowroom(locale);
  const [key, setKey] = useState('');
  useEffect(() => setKey(new URLSearchParams(location.search).get('produto') ?? ''), []);
  const product = products.find(item => item.slug === key || item.id === key);
  const [artwork, setArtwork] = useState<ArtworkReference | null>(null);
  const [position, setPosition] = useState(initialPosition);
  const [quantity, setQuantity] = useState('1');
  const [notes, setNotes] = useState('');
  const [fileState, setFileState] = useState<'idle' | 'pending' | 'error'>('idle');
  const request = useRef(0);
  useEffect(() => () => { request.current++; }, []);
  const count = Number(quantity);
  const canQuote = Number.isInteger(count) && count >= 1 && count <= 999999 && fileState !== 'pending';

  async function chooseArtwork(file?: File) {
    if (!file) return;
    const token = ++request.current;
    setFileState('pending');
    try {
      const preview = await readArtwork(file);
      if (request.current !== token) return;
      setArtwork(preview);
      setPosition(initialPosition);
      setFileState('idle');
    } catch {
      if (request.current === token) setFileState('error');
    }
  }

  function removeArtwork() {
    request.current++;
    setArtwork(null);
    setFileState('idle');
    setPosition(initialPosition);
  }

  return <section className="lab-studio lab-content" aria-labelledby="studio-title">
    <a className="studio-back" href={localizedPath('home', locale) + '#produtos'}><ArrowLeft size={17} aria-hidden="true" />{c.back}</a>
    <h1 id="studio-title">VELKS Custom Studio</h1>
    <p className="studio-intro">{c.intro}</p>
    <label className="studio-picker">{c.choose}
      <select value={product?.slug ?? ''} onChange={event => {
        const slug = event.currentTarget.value;
        setKey(slug);
        setPosition(initialPosition);
        const url = new URL(location.href);
        if (slug) url.searchParams.set('produto', slug);
        else url.searchParams.delete('produto');
        history.replaceState(null, '', url);
      }}>
        <option value="">{c.unknown}</option>
        {products.map(item => <option key={item.id} value={item.slug}>{item.title}</option>)}
      </select>
    </label>
    {product && <div className="studio-layout">
      <figure>
        <div className="studio-preview">
          {product.image
            ? <img className="studio-reference" src={product.image.src} width={product.image.width} height={product.image.height} alt={c.reference + ' — ' + product.title} />
            : <div className="studio-no-photo"><ImageIcon size={28} aria-hidden="true" />{c.noPhoto}</div>}
          {artwork && <img className="studio-artwork" src={artwork.previewUrl} alt="" width={artwork.width} height={artwork.height}
            style={{ left: position.x + '%', top: position.y + '%', width: position.scale + '%', maxHeight: position.scale + '%' }} />}
        </div>
        <figcaption>{c.indicative}</figcaption>
      </figure>
      <form className="studio-controls" onSubmit={event => {
        event.preventDefault();
        if (!canQuote) return;
        const draft: OrderDraft = { productId: product.id, quantity: count, notes, customization: artwork ? position : undefined };
        openProject([productInterest(product)], event.currentTarget.querySelector('button[type="submit"]'), draft);
      }}>
        <h2>{product.title}</h2>
        <p className="studio-mode">{c.modes[modeIndex[supplyMode(product)]]}</p>
        <div className="studio-upload">
          <label><strong>{artwork ? c.replace : c.upload}</strong>
            <input type="file" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" aria-describedby="studio-file-hint"
              onChange={event => { const input = event.currentTarget; const file = input.files?.[0]; input.value = ''; void chooseArtwork(file); }} />
          </label>
          <small id="studio-file-hint">{c.fileHint}</small>
          {fileState === 'pending' && <small role="status">{c.pending}</small>}
          {fileState === 'error' && <small className="studio-error" role="alert">{c.invalid}</small>}
        </div>
        {artwork && <div className="studio-adjust">
          {(Object.keys(initialPosition) as (keyof Customization)[]).map(axis => <label key={axis}>
            <span>{c[axis]} <output>{position[axis]}%</output></span>
            <input type="range" min={axis === 'scale' ? 8 : 10} max={axis === 'scale' ? 65 : 90} value={position[axis]} aria-valuetext={position[axis] + '%'}
              onChange={event => { const value = event.currentTarget.valueAsNumber; setPosition(current => ({ ...current, [axis]: value })); }} />
          </label>)}
          <button type="button" className="studio-remove" onClick={removeArtwork}>{c.remove}</button>
        </div>}
        <label>{c.quantity}<input type="number" inputMode="numeric" min={1} max={999999} step={1} required value={quantity} onChange={event => setQuantity(event.currentTarget.value)} /></label>
        <label>{c.notes}<textarea rows={2} maxLength={500} value={notes} onChange={event => setNotes(event.currentTarget.value)} /></label>
        <div className="studio-summary">
          <strong>{c.summary}</strong>
          <p>{product.title} · {c.quantity} {canQuote ? count : '—'}</p>
          {artwork && <p>{c.artwork} · {c.x} {position.x}% · {c.y} {position.y}% · {c.scale} {position.scale}%</p>}
          {notes.trim() && <p>{notes.trim()}</p>}
        </div>
        <span className="studio-file-note">{c.attach}</span>
        <button className="lab-primary" type="submit" aria-haspopup="dialog" aria-controls="project-configurator" disabled={!canQuote}>
          {supplyMode(product) === 'DESIGN_ONLY' ? c.design : c.quote}<ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </form>
    </div>}
  </section>;
}
