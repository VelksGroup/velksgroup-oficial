import { escape } from './render.ts';
import type { Identity } from './store.ts';

export const panelPath = '/rebranding-preview/admin/editorial/';
const input = (name:string,title:string,type='text') => '<label>'+title+'<input name="'+name+'" type="'+type+'"></label>';
export function panelDocument(enabled:boolean, identity?:Identity) {
  const login = '<h1>Painel editorial</h1><form id="editorial-login">'+input('email','E-mail','email')
    +input('password','Palavra-passe','password')+'<button>Entrar</button></form>';
  const editor = '<h1>Painel editorial</h1><p>Função: '+escape(identity?.role ?? '')+'</p>'
    +'<button id="editorial-logout">Terminar sessão</button>'
    +'<section aria-labelledby="entries"><h2 id="entries">Artigos</h2>'+input('find','Pesquisar no painel','search')
    +'<div id="editorial-articles"></div><button id="editorial-new">Novo rascunho</button></section>'
    +'<section aria-labelledby="document"><h2 id="document">Editar artigo</h2><form id="editorial-editor">'
    +input('title','Título')+input('slug','Slug')+input('groupId','Grupo de traduções')
    +'<label>Idioma<select name="locale"><option>pt-PT</option><option>en</option><option>fr</option><option>es</option></select></label>'
    +'<label>Categoria<select name="category"><option value="web">Websites e Comércio Digital</option><option value="marketing">Marketing e Visibilidade</option>'
    +'<option value="ai">IA e Automação</option><option value="software">Software e Gestão</option><option value="brand">Branding e Equipamento</option>'
    +'<option value="strategy">Estratégia Empresarial</option></select></label>'
    +input('excerpt','Resumo')+input('metaTitle','Title SEO')+input('metaDescription','Descrição SEO')
    +'<label>Conteúdo Markdown<textarea name="body" rows="12"></textarea></label>'
    +'<label>Capa PNG, JPEG ou WebP até 2 MB<input name="file" type="file" accept="image/png,image/jpeg,image/webp"></label>'
    +input('alt','Texto alternativo da capa')
    +'<label>Referências e ligações<textarea name="relations" rows="8"></textarea></label>'
    +'<button type="button" id="editorial-upload">Carregar capa</button><button type="submit">Guardar artigo</button>'
    +'<button type="button" id="editorial-preview">Pré-visualizar</button></form><div id="editorial-sample"></div>'
    +(identity?.role==='publisher' ? '<form id="editorial-transition">'+input('schedule','Agendamento em Europe/Lisbon','datetime-local')
      +'<button type="button" data-action="schedule">Agendar</button><button type="button" data-action="publish">Publicar no ambiente de teste</button>'
      +'<button type="button" data-action="unpublish">Despublicar</button><button type="button" data-action="archive">Arquivar</button></form>' : '')
    +'</section><section><h2>Importar conteúdos</h2><form id="editorial-import"><label>Contrato JSON<textarea name="json" rows="9"></textarea></label>'
    +'<label>Artigo Markdown<input name="markdown" type="file" accept=".md,.markdown,text/plain,text/markdown"></label>'
    +'<button type="button" id="editorial-markdown">Usar Markdown no editor</button><button>Importar rascunhos</button></form></section>'
    +'<section><h2>Publicação</h2><p id="editorial-policy-current"></p>'
    +(identity?.role==='publisher' ? '<form id="editorial-policy"><label><input type="checkbox" name="autopublish"> Autopublicação em teste</label>'
      +'<button>Atualizar política</button></form>' : '')
    +'</section><section><h2>Auditoria recente</h2><ol id="editorial-audit"></ol></section>';
  return '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<meta name="robots" content="noindex, nofollow"><title>VELKS Insights | Painel editorial</title><link rel="stylesheet" href="/insights/editor.css"></head><body>'
    +'<main><a href="/rebranding-preview/pt/blog/">VELKS Insights</a>'
    +(!enabled ? '<h1>Painel editorial</h1><p>O armazenamento editorial de teste ainda não está configurado neste ambiente.</p>' : identity ? editor : login)
    +'<p id="editorial-message" role="status" aria-live="polite"></p></main>'
    +(enabled?'<script defer src="/insights/editor.js"></script>':'')+'</body></html>';
}
