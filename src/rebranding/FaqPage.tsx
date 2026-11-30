import { useEffect, useId, useState } from 'react';
import { ArrowUpRight, ChevronDown, Search } from 'lucide-react';
import type { Locale } from './international';
import { formatLocale } from './international';
import { faqMeta, faqUpdated } from './faqMetadata';
import { faqGroups, normalizeQuestion } from './faqContent';
import { faqStructuredData } from './faqSchema';
import type { OpenProject } from './projectBrief';
import './faq.css';

export function FaqPage({locale, release, openProject}: {locale:Locale; release:boolean; openProject:OpenProject}) {
  const copy=faqMeta[locale];
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState('all');
  const searchId=useId();
  const needle=normalizeQuestion(query);
  const groups=faqGroups(locale,release).filter(group=>category==='all' || category===group.id)
    .map(group=>({...group,entries:group.entries.filter(item=>normalizeQuestion(item.question+' '+item.answer).includes(needle))}))
    .filter(group=>group.entries.length);
  const count=groups.reduce((sum, group)=>sum+group.entries.length,0);
  const categories=faqGroups(locale,release);
  const date=new Intl.DateTimeFormat(formatLocale(locale),{dateStyle:'long',timeZone:'UTC'}).format(new Date(faqUpdated));

  useEffect(()=>{
    const script=document.getElementById('lab-structured-data');
    if (script) script.textContent=JSON.stringify(faqStructuredData(locale,release,location.origin));
  },[locale,release]);

  return <article className="velks-faq" aria-labelledby="faq-title">
    <header className="velks-faq-intro">
      <h1 id="faq-title">{copy.title}</h1>
      <p>{copy.description}</p>
      <p className="velks-faq-updated">{copy.updated} <time dateTime={faqUpdated}>{date}</time></p>
    </header>
    <div className="velks-faq-layout">
      <aside className="velks-faq-filters" aria-label={copy.topics}>
        <label htmlFor={searchId}><Search aria-hidden="true" size={18}/>{copy.search}</label>
        <input id={searchId} type="search" value={query} onChange={event=>setQuery(event.target.value)} />
        <select className="velks-faq-category-select" aria-label={copy.topics} value={category}
          onChange={event=>setCategory(event.target.value)}>
          <option value="all">{copy.all}</option>
          {categories.map(group=><option key={group.id} value={group.id}>{group.title}</option>)}
        </select>
        <div className="velks-faq-categories" role="group" aria-label={copy.topics}>
          <button type="button" aria-pressed={category==='all'} onClick={()=>setCategory('all')}>{copy.all}</button>
          {categories.map(group=><button type="button" key={group.id} aria-pressed={category===group.id} onClick={()=>setCategory(group.id)}>{group.title}</button>)}
        </div>
      </aside>
      <div className="velks-faq-results">
        <p className="lab-sr-only" role="status">{copy.count} {count}</p>
        {!count && <p>{copy.empty}</p>}
        {groups.map(group=><section key={group.id} aria-labelledby={'faq-group-'+group.id} className="velks-faq-group">
          <h2 id={'faq-group-'+group.id}>{group.title}</h2>
          {group.entries.map(({id,question,answer,links})=><details key={id} id={'faq-'+id}>
            <summary>{question}<ChevronDown size={18} aria-hidden="true"/></summary>
            <p>{answer}</p>
            {!!links.length && <ul aria-label={copy.sources}>{links.map(link=><li key={link.href}>
              <a href={link.href}>{link.label}<ArrowUpRight size={15} aria-hidden="true"/></a>
            </li>)}</ul>}
          </details>)}
        </section>)}
        <button type="button" className="phoenix-primary" aria-haspopup="dialog" aria-controls="project-configurator"
          onClick={event=>openProject([],event.currentTarget)}>{copy.project}<ArrowUpRight size={17} aria-hidden="true"/></button>
      </div>
    </div>
  </article>;
}
