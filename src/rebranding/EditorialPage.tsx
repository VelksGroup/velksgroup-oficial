import type { MouseEvent } from 'react';
import type { OpenProject } from './projectBrief';
import { editorialProjectOptions } from './editorialCopy';

export function EditorialPage({ html = '', openProject }: {html?:string; openProject:OpenProject}) {
  function activate(event:MouseEvent<HTMLElement>) {
    if (event.button!==0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[data-insights-project]');
    const choice = editorialProjectOptions.find(option => target && target.dataset.insightsProject === option);
    if (!target || !choice) return;
    event.preventDefault();
    openProject([choice],target);
  }
  return <div id="insights-content" className="insights" onClick={activate} dangerouslySetInnerHTML={{__html:html}}/>;
}
