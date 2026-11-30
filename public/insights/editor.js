const endpoint='/rebranding-preview/admin/editorial/';
const get=id=>document.getElementById(id);
const notice=message=>get('editorial-message').textContent=message;
async function request(action,payload,method=payload===undefined?'GET':'POST',type='application/json'){
  const response=await fetch(endpoint+action,{method,headers:payload===undefined?undefined:{'Content-Type':type},
    body:type==='application/json'&&payload!==undefined?JSON.stringify(payload):payload,credentials:'same-origin',cache:'no-store'});
  const result=await response.json();
  if(!response.ok) throw Error(result.error ?? 'Não foi possível concluir.');
  return result;
}
function listen(target,event,callback){
  target?.addEventListener(event,async e=>{
    e.preventDefault();
    try{await callback(e);}catch(error){notice(error.message);}
  });
}
const login=get('editorial-login'), editor=get('editorial-editor'), imports=get('editorial-import');
let rows=[],policy,selected=null,cover={src:'',alt:''};
const fields=['title','slug','groupId','locale','category','excerpt','metaTitle','metaDescription','body'];
const blank={locale:'pt-PT',category:'web',cta:'web',sources:[],serviceIds:[],productIds:[],tags:[]};
listen(login,'submit',async()=>{
  await request('login',Object.fromEntries(new FormData(login)));
  location.reload();
});
listen(get('editorial-logout'),'click',async()=>{await request('logout',{});location.reload();});
function fill(row){
  selected=row ?? null;
  const article=row ?? blank;
  cover=article.cover ?? {src:'',alt:''};
  for(const field of fields) editor.elements.namedItem(field).value=article[field]??'';
  editor.elements.namedItem('alt').value=cover.alt;
  const {sources,serviceIds,productIds,tags,cta}=article;
  editor.elements.namedItem('relations').value=JSON.stringify({sources,serviceIds,productIds,tags,cta},null,2);
  get('editorial-sample').replaceChildren();
}
function list(){
  const query=document.querySelector('[name=find]').value.toLowerCase();
  const items=rows.filter(row=>[row.title,row.slug,row.locale,row.status].join(' ').toLowerCase().includes(query));
  get('editorial-articles').replaceChildren(...items.map(row=>{
    const button=document.createElement('button');
    button.textContent=row.title+' · '+row.locale+' · '+row.status+' · r'+row.revision;
    button.addEventListener('click',()=>{fill(row);editor.elements.namedItem('title').focus();});
    return button;
  }));
}
async function refresh(key){
  const state=await request('state');
  rows=state.articles;policy=state.policy;
  get('editorial-policy-current').textContent='Release pública: '+(policy.releaseEnabled?'ativa':'inativa')
    +' · Autopublicação: '+(policy.autopublish?'ativa':'inativa');
  const form=get('editorial-policy');
  if(form) form.elements.namedItem('autopublish').checked=policy.autopublish;
  get('editorial-audit').replaceChildren(...state.audit.slice(-12).reverse().map(entry=>{
    const item=document.createElement('li');
    item.textContent=[new Date(entry.at).toLocaleString('pt-PT',{timeZone:'Europe/Lisbon'}),entry.action,entry.groupId,
      entry.locale,entry.revision===undefined?null:'r'+entry.revision,entry.actor].filter(Boolean).join(' · ');
    return item;
  }));
  list();
  fill(rows.find(row=>row.groupId+':'+row.locale===key));
}
function collect(){
  const data=Object.fromEntries(fields.map(field=>[field,editor.elements.namedItem(field).value]));
  const extras=JSON.parse(editor.elements.namedItem('relations').value);
  return {...extras,...data,author:'velks-editorial',cover:{...cover,alt:editor.elements.namedItem('alt').value},
    idempotencyKey:selected?.idempotencyKey??'work:'+data.groupId+':'+data.locale};
}
if(editor){
  listen(get('editorial-new'),'click',()=>{fill();editor.elements.namedItem('title').focus();});
  document.querySelector('[name=find]').addEventListener('input',list);
  listen(get('editorial-upload'),'click',async()=>{
    const file=editor.elements.namedItem('file').files[0];
    if(!file) throw Error('Escolha uma capa.');
    if(file.size>2000000) throw Error('A capa excede 2 MB.');
    const result=await request('upload',file,'POST',file.type||'application/octet-stream');
    cover={src:result.cover,alt:editor.elements.namedItem('alt').value};
    notice('Capa carregada. Guarde o artigo.');
  });
  listen(editor,'submit',async()=>{
    const article=collect();
    const key=article.groupId+':'+article.locale;
    const revisions=selected?{[selected.groupId+':'+selected.locale]:selected.revision}:{};
    if(selected&&key!==selected.groupId+':'+selected.locale) throw Error('Use Novo rascunho para criar outra tradução.');
    await request('mutate',{action:'save',articles:[article],revisions});
    await refresh(key);notice('Artigo guardado.');
  });
  listen(get('editorial-preview'),'click',async()=>{
    const {html}=await request('sample',collect());
    const frame=document.createElement('iframe');
    frame.sandbox='';
    frame.title='Pré-visualização editorial';
    frame.srcdoc=html;
    get('editorial-sample').replaceChildren(frame);
  });
  listen(imports,'submit',async()=>{
    const document=JSON.parse(imports.elements.namedItem('json').value);
    await request('mutate',{action:'save',articles:document.articles,revisions:document.revisions});
    await refresh();
    notice('Importação validada.');
  });
  listen(get('editorial-markdown'),'click',async()=>{
    const file=imports.elements.namedItem('markdown').files[0];
    if(!file || !/\.md$|\.markdown$/i.test(file.name) || file.size>50000) throw Error('Escolha um ficheiro Markdown até 50 KB.');
    editor.elements.namedItem('body').value=await file.text();
    editor.elements.namedItem('body').focus();notice('Markdown carregado no editor.');
  });
  for(const button of document.querySelectorAll('[data-action]')) listen(button,'click',async()=>{
    if(!selected) throw Error('Guarde e selecione o artigo primeiro.');
    const key=selected.groupId+':'+selected.locale;
    await request('mutate',{action:button.dataset.action, groupId:selected.groupId,locale:selected.locale,
      revision:selected.revision,schedule:get('editorial-transition').elements.namedItem('schedule').value});
    await refresh(key);notice('Estado atualizado neste ambiente de teste.');
  });
  listen(get('editorial-policy'),'submit',async e=>{
    const data=new FormData(e.currentTarget ?? get('editorial-policy'));
    await request('mutate',{action:'policy',policy:{...policy,autopublish:data.has('autopublish')}});
    await refresh(selected&&selected.groupId+':'+selected.locale);
    notice('Política atualizada.');
  });
  refresh().catch(error=>notice(error.message));
}
