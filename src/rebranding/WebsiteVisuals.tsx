import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ArrowRight, Building2, CircleDot, Globe2, Mail, MapPin, Monitor, Radar, Search, ShieldCheck, Sparkles, UserRoundPlus, Users, Zap } from 'lucide-react';
import { websiteModalities, websitesCopy, type WebsiteModality } from './websitesCopy';
import { useServiceReel } from './useServiceReel';

type Copy = (typeof websitesCopy)['en'];
type Scene = 'hero' | 'physical' | 'digital';
const benefits = [Radar, ShieldCheck, UserRoundPlus];

function WebsiteImage({ name, alt = '' }: { name: Scene; alt?: string }) {
  const hero = name === 'hero';
  const variants = hero ? [520,1040] : [480,960];
  const asset = (width: number) => '/rebranding/websites/' + name + '-' + width + '.webp';
  return <img src={asset(variants[1])} srcSet={variants.map(width => asset(width) + ' ' + width + 'w').join(', ')}
    sizes={hero ? '(max-width: 799px) 90vw, (max-width: 1380px) 48vw, 660px' : '(max-width: 700px) 90vw, 720px'}
    width={1536} height={1024} alt={alt} fetchPriority={hero ? 'high' : undefined}
    loading={hero ? 'eager' : 'lazy'} decoding="async" />;
}

export function WebsiteDevices({ copy }: { copy: Copy }) {
  return <figure className="website-devices">
    <div className="website-device-scene">
      <WebsiteImage name="hero" alt={copy.demo} />
    </div>
    <ul className="website-benefits">{copy.benefits.map((label, index) => {
      const Icon = benefits[index];
      return <li key={index}><Icon size={18} aria-hidden="true" />{label}</li>;
    })}</ul>
  </figure>;
}

export function WebsiteComparison({ copy }: { copy: Copy }) {
  const { track, panel, stage, choose } = useServiceReel(2);
  return <div className="service-reel website-comparison" id="website-comparison" ref={track} data-stage={stage}>
    <div className="service-reel-panel" ref={panel}>
      <h2 id="website-comparison-title">{copy.compareTitle}</h2>
      <div className="website-composite" aria-hidden="true">
        <div className="website-building"><WebsiteImage name="physical" /></div>
        <div className="website-connected"><WebsiteImage name="digital" /></div>
      </div>
      <div className="website-compare-labels" role="group" aria-label={copy.compareLabel}>
        {[copy.physical, copy.digital].map(([title, fact, description], index) => {
          const Icon = index === 0 ? Building2 : Globe2;
          return <div key={index}>
            <button type="button" aria-pressed={stage === index} onClick={() => choose(index)}>
              <Icon aria-hidden="true" size={18} />{title}
            </button>
            <p><strong>{fact}</strong> {description}</p>
          </div>;
        })}
      </div>
    </div>
  </div>;
}

const channelIcons = [Search, MapPin, Users, Zap, Globe2, Mail];
const inbound = [30,90,150,210].map(y => 'M 190 ' + y + ' C 310 ' + y + ', 327 120, 452 120');
const outbound = 'M 515 120 H 760';

export function WebsiteFlow({ copy }: { copy: Copy }) {
  const [active, setActive] = useState(4);
  const [chosen, setChosen] = useState(false);
  const [visible, setVisible] = useState(false);
  const map = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!map.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= .35), { threshold:[0,.35] });
    observer.observe(map.current);
    return () => observer.disconnect();
  }, []);

  return <div className="website-flow">
    <h2>{copy.flowTitle}</h2>
    <p className="service-lead">{copy.flowIntro}</p>
    <div className="website-flow-map" ref={map} data-running={visible ? '' : undefined} data-manual={chosen ? '' : undefined}>
      <svg viewBox="0 0 960 240" preserveAspectRatio="none" aria-hidden="true">
        {[...inbound,outbound].map((d,index) => <path key={d} className="website-connection-base"
          d={d} data-selected={index === 4 || active === index} />)}
        {inbound.map((d,index) => <path key={d} className="website-connection-pulse website-inbound" pathLength="100"
          d={d} data-chosen={chosen && active === index ? '' : undefined}
          style={{ '--flow-delay': (index * 3) + 's' } as CSSProperties} />)}
        <path className="website-connection-pulse website-outbound" pathLength="100" d={outbound} />
      </svg>
      {copy.flow.map(([name], index) => {
        const Icon = channelIcons[index];
        return <button type="button" key={index} className={'website-node website-node-' + index}
          aria-pressed={active === index} aria-controls={'website-channel-' + index} onClick={() => { setActive(index); setChosen(true); }}>
          <Icon size={19} aria-hidden="true" /><span>{name}</span>{index === 5 && <ArrowRight size={17} aria-hidden="true" />}
        </button>;
      })}
    </div>
    <div className="website-flow-current" aria-live="polite">
      {copy.flow.map(([name, description], index) => <p key={index} id={'website-channel-' + index} hidden={active !== index}>
        <strong>{name}</strong> {description}
      </p>)}
    </div>
    <p className="website-opportunity">{copy.opportunity}</p>
  </div>;
}

function DiagramPanel({ name, icon }: { name: string; icon?: ReactNode }) {
  return <span className="website-diagram-panel"><i /><span>{icon}{name}</span><b /><b /></span>;
}

function ModeDiagram({ mode, screen, modules }: { mode: WebsiteModality; screen: Copy['screen']; modules: Copy['modules'] }) {
  return <div className="website-mode-diagram" data-mode={mode} aria-hidden="true">
    <div className="website-diagram-layout">
      <div className="website-diagram-main">
        <DiagramPanel name={screen[0]} icon={<Monitor size={16} />} />
        <div className="website-diagram-outline">
          {screen.slice(1).map(label => <span className="website-diagram-line" key={label}><CircleDot size={12} />{label}</span>)}
        </div>
      </div>
      <div className="website-diagram-branches">
        {modules.map((label,index) => <div className="website-diagram-branch" key={index} style={{ '--branch-delay':index * 34 + 'ms' } as CSSProperties}>
          <div className="website-diagram-route"><DiagramPanel name={screen[index + 1] ?? ''} /></div>
          <div className="website-diagram-module"><DiagramPanel name={label} icon={<Sparkles size={14} />} /></div>
        </div>)}
      </div>
    </div>
  </div>;
}

export function WebsiteModalities({ copy, onCommit }: { copy: Copy; onCommit: (mode: WebsiteModality) => void }) {
  const { track, panel, stage, choose } = useServiceReel(3);
  const mode = websiteModalities[stage];
  return <div className="service-reel service-mode-reel" ref={track} data-stage={stage}>
    <div className="service-reel-panel" ref={panel}>
      <h2 id="service-modalities-title">{copy.modesTitle}</h2>
      <p className="service-lead">{copy.modesIntro}</p>
      <fieldset className="website-mode-selector">
        <legend className="lab-sr-only">{copy.modeLabel}</legend>
        {websiteModalities.map((id,index) => <label key={id}>
          <input type="radio" name="website-mode" value={id} checked={mode === id}
            onClick={() => { choose(index); onCommit(id); }}
            onChange={(event) => { if (event.target.checked) { choose(index); onCommit(id); } }} />
          <span>{copy.modes[id][0]}</span>
        </label>)}
      </fieldset>
      <div className="website-mode-layout">
        <ModeDiagram mode={mode} screen={copy.screen} modules={copy.modules} />
        <div className="website-mode-copy" aria-live="polite">
          {websiteModalities.map(id => <div key={id} hidden={mode !== id}><h3>{copy.modes[id][1]}</h3><p>{copy.modes[id][2]}</p></div>)}
        </div>
      </div>
    </div>
  </div>;
}
