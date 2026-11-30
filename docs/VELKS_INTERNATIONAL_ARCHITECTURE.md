# VELKS · Arquitetura internacional

## Ambiente e rotas

A stack é React 19, Vite 6, TypeScript e Node 24. A build privada mantém a homepage anterior em `/` e inclui o laboratório em `/rebranding-preview`. A homepage do laboratório tem versões `/rebranding-preview/pt/`, `/rebranding-preview/en/`, `/rebranding-preview/fr/` e `/rebranding-preview/es/`. O português é PT-PT e o inglês é o fallback internacional.

`src/rebranding/routes.ts` é o registo de páginas. Cada ID interno tem slugs localizados e estado de publicação. As traduções disponíveis derivam dos slugs efetivamente definidos. As rotas planeadas ficam fora do build e da navegação. O Custom Studio e a política da Academy estão disponíveis nas quatro línguas do laboratório. Os URLs antigos do Studio e da política continuam disponíveis em português.

## Preferências

O Routing Middleware da Vercel corresponde apenas à raiz do laboratório. Em GET e HEAD, deixa crawlers reconhecidos acederem ao HTML inglês com as quatro versões no seletor. Para os restantes pedidos, emite 307 para um destino interno com os parâmetros originais e `Cache-Control: private, no-store`. A prioridade é URL localizada, cookie manual, país Vercel, Accept-Language com q-values na ausência de país e inglês por defeito. O país provém do cabeçalho Vercel. O módulo `localeRedirect.ts` contém o mapa de países, incluindo o conjunto de países hispanófonos.

O seletor usa ligações reais. Com JavaScript, ligações entre traduções da mesma página preservam o estado em memória, o parâmetro `produto` no Studio e as âncoras partilhadas da homepage. A escolha manual grava um cookie primário com validade de 180 dias, SameSite=Lax, Path do laboratório e Secure em HTTPS. Uma preferência local do seletor anterior pode ser migrada depois da primeira visita, sem substituir o idioma explícito da URL. Formatação regional, etiquetas de idioma e codificação WhatsApp reutilizam `international.ts` e as traduções existentes.

O script de tema em `theme.ts` é inserido no HTML antes das folhas de estilo e o seu SHA-256 está no CSP do Preview. Mantém a preferência `velks-lab-theme`. Sem uma preferência válida, acompanha o tema do sistema. Alterações no script exigem atualizar o hash e correr o teste CSP.

## HTML, SEO e publicação

| Comando | Saída | Uso |
| --- | --- | --- |
| `npm run build:preview` | `dist/` | Deployment privado. Vercel Authentication, noindex/nofollow, robots fechado e ausência de sitemap. |
| `npm run build:international` | `dist-international/` | Release candidate local. Rotas sem prefixo, canonical e hreflang, sitemap e robots próprios. A build bloqueia este modo na Vercel. |
| `npm run build:production` | `dist-production/` | Build legada fora da F1-C0. |

O plugin `scripts/internationalBuild.ts` reutiliza os componentes React na pré-renderização. O HTML inicial inclui texto principal, navegação, metadata e CSS da rota. Uma entrada de browser hidrata o layout e carrega o módulo da página correspondente. O Three.js do emblema depende da homepage e é carregado depois da hidratação. O footer interativo mantém o seu Shadow DOM. A ficha institucional da homepage também está no JSON-LD inicial.

`routeMetadata.ts` usa o registo para gerar SEO Head e Organization. A área de atuação mundial é uma declaração de cobertura. As moradas físicas vêm de `velksContacts.ts` e os representantes comerciais aparecem como ContactPoint. O LinkedIn é o perfil institucional já ligado no footer. `availableLanguage` depende da confirmação de idiomas atendidos por canal.

O sitemap local inclui as quatro homepages canónicas, com alternates recíprocos e sem datas inventadas. `pt-PT` e `pt-BR` apontam para o mesmo conteúdo PT-PT. `fr`, `fr-LU` e `fr-FR` partilham conteúdo editorial francês. O `x-default` aponta para a versão inglesa equivalente. Só rotas marcadas como indexáveis e elegíveis para release entram no ficheiro.

Para acrescentar uma página, definir o ID e os slugs disponíveis, adicionar traduções e metadata, ligar o módulo React na entrada do browser e no renderer e manter o estado planeado até à aprovação. Ativar navegação e indexação apenas quando existir conteúdo validado. Executar `npm run lint`, ambas as builds e `npm run test:international`. Definir `VELKS_TEST_BUILD=1` para incluir verificações dos HTML e do sitemap gerados.

## Mapa para a futura migração

Auditoria HTTP de leitura em 26 de novembro de 2026.

| URL atual ou recurso | Estado observado | Tratamento futuro |
| --- | --- | --- |
| `/` | 200. Canonical atual na raiz, Open Graph e grafo com Organization, LocalBusiness, WebSite e FAQPage. | Manter entrada rastreável na raiz. Negociar idioma com 307 apenas na raiz. |
| `/?lang=pt`, `/?lang=en`, `/?lang=fr`, `/?lang=es` | 200 e referenciados no sitemap público. | Mapear futuramente para `/pt/`, `/en/`, `/fr/`, `/es/` com 301 se a equivalência editorial for confirmada. Preservar parâmetros úteis. |
| `/?lang=it` e `/?lang=de` | 200 e referenciados no sitemap público. | Preservar até decidir cobertura ou equivalência editorial. |
| `/pt/`, `/en/`, `/fr/`, `/es/` | 404 no domínio oficial. | Publicar só na migração autorizada e validar antes da alteração do sitemap. |
| `/privacidade`, `/privacy`, `/legal`, `/servicos`, `/produtos`, `/portfolio`, `/checkout` | 404 nas sondagens HTTP. A homepage atual expõe conteúdo e diálogos legais na aplicação. | Inventariar âncoras e manter os diálogos até aprovação de páginas equivalentes. |
| `/robots.txt`, `/sitemap.xml`, `/logo-oficial.png` | 200. O sitemap aponta para a raiz e alternates por query. | Preservar a URL do logótipo. Substituir os ficheiros de descoberta apenas na transição aprovada. |

O website legado usa o cliente de Analytics apenas no modo operacional e encaminhamento Orion no perfil operacional de Vite. O Preview conserva o bloqueio e mantém a abertura autorizada dos links de WhatsApp. A aplicação futura do middleware na raiz do domínio oficial requer trocar o matcher e ativar a base de release nesse ambiente. A migração de URLs, idiomas por canal, crawlers em produção e os redirecionamentos definitivos aguardam validação específica.
