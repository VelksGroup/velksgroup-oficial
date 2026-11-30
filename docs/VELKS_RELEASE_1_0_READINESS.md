# VELKS Group · Prontidão da Release 1.0

A retoma F4-B atualiza a cronologia, a ficha do prestador, a privacidade e o hreflang dos índices. Os dados profissionais obrigatórios são carregados de configuração local ignorada pelo Git e disponibilizados através de Jurídico no rodapé.

## Estado e identificação

A publicação oficial usa o pacote internacional e a identidade efetiva do prestador confirmada pela VELKS. A validação deve ser repetida no deployment preparado e no domínio público.

- Checkpoint F2-C.2-B aprovado `fa7a438`. Commit candidato F4-A `268e15f`, assente em `73530ba` e no inventário `3db3408`.
- Worktree `C:/Users/secre/Desktop/velksgroup-rebranding-preview`. Branch `codex/velks-f1-preview`.
- Projeto privado `velksgroup-rebranding-preview`, `prj_c1QeBTHJfH7eDU5TA9H5OjEXpjic`, Node 24.x, Vercel Authentication em todos os deployments.
- Preview e auditoria remota — [Preview autenticado](https://velksgroup-rebranding-preview-bdj5yhyrr-velksgroups-projects.vercel.app/rebranding-preview/pt/), deployment `dpl_Bo1C4m2WKqMRiUMYycpYVC4a5zcR`. A prova HTTP validou 108 rotas, 20 cenários editoriais, 24 imagens e cinco respostas de proteção, entrada ou isolamento. Sem sessão, a Vercel devolveu 302. Com sessão, as páginas responderam HTTP 200 com noindex, nofollow. A entrada localizada via preferência devolveu 307 e o painel sem Supabase devolveu 503 protegido.

A produção manteve o deployment `dpl_7fp99dcxrx7Jzvg8FtRmGNsUkF27` e o commit `63da423eafeccb886b4d161ec78c3c7d1728ff48`. O domínio oficial respondeu HTTP 200 e o ficheiro de verificação coincide com o candidato.

## Inventário e evidências

O Aditamento II acrescenta a página Sobre em quatro idiomas ao candidato local, com retrato dos fundadores e o grafo AboutPage. O sitemap atualizado contém 104 URLs. Os números da publicação remota acima correspondem ao Preview anterior. A revisão com Sobre ainda requer autorização para um Preview privado de substituição. [Rotas, fotografia e validação do Aditamento II](./VELKS_ABOUT_F4_A.md)

| Componente | Resultado |
| --- | --- |
| Homepage e serviços | 4 homepages, 13 serviços e 52 rotas de serviços. Catálogos, showrooms, portfólio e footer aprovados. |
| Header | CTA verde de cápsula com seta e efeito de luz existente. Abre o Conversion Center sem iniciar WhatsApp. |
| Redes Sociais | A descrição segue os seis nós em mobile. A regra desktop mantém a altura original. |
| FAQ | 45 perguntas em 10 grupos, quatro rotas, pesquisa, seletor de categoria compacto em mobile, accordion e ligação no footer. Slugs em PT `/pt/perguntas-frequentes/`, EN `/en/faq/`, FR `/fr/questions-frequentes/` e ES `/es/preguntas-frecuentes/`. |
| Sobre a VELKS | 4 páginas localizadas. Presença internacional, cronologia, fundadores, valores e forma de trabalhar. |
| VELKS Insights | 9 originais, 36 versões, 4 índices. Web, sinalética e descoberta na pesquisa são os três temas F4-A. |
| Imagem institucional | 1200 × 630, JPG com 93.963 bytes. Fénix em três quartos via ImageGen e logótipo oficial aplicado na composição. |
| Ícones | SVG, PNG 16 e 32, ICO multirresolução e Apple Touch 180 × 180. Referências antigas permanecem acessíveis. |
| Artefacto internacional | 100 URLs no sitemap, 100 rotas servidas em teste HTTP local, 20 cenários de pesquisa/paginação/404, 24 imagens e 8 verificações de redirects/isolamento. O código editorial público usa as sementes e uma função de leitura. A CLI Vercel compilou localmente o proxy e a função de leitura para Node 24.x, incluindo as regras dos quatro índices. |

O inventário completo está em [VELKS_EDITORIAL_URLS.json](./VELKS_EDITORIAL_URLS.json). As fontes, capas e propostas de distribuição estão na [edição F4-A](./VELKS_EDITORIAL_F4_A.md). O manifesto e os três lotes de importação foram testados com 36 chaves idempotentes únicas. Painel, migrações e configuração futura de Supabase foram preservados.

## SEO, AEO, GEO e migração

Verificação das 100 páginas do sitemap com H1 único, HTML inicial localizado, canonical absoluto, alternativas recíprocas e x-default. O esquema utiliza a VELKS no identificador permanente `https://velksgroup.com/#organization`, com Service, WebPage, BlogPosting e FAQPage conforme o conteúdo. A FAQ só descreve factos verificados ou declarações institucionais qualificadas. Todos os 45 pares coincidem com os dados estruturados.

O [mapa de migração](./VELKS_RELEASE_URL_MIGRATION.md) cobre o sitemap do site anterior, URLs legadas, tratamento de 404 e verificação Google. O idioma explícito precede preferências. As URLs antigas PT, EN, FR e ES recebem 308 direto, com os parâmetros úteis. IT e DE respondem com a referência inglesa e o seletor, até decisão da VELKS sobre futuras equivalências. As rotas legais mantêm os diálogos originais. As URLs de privacidade e termos testadas devolviam 404 no website anterior.

A regra geral de robots.txt foi mantida. Foram separados os conceitos de rastreamento para descoberta e uso no treino. llms.txt atualiza sede, contactos, idiomas e destinos de referência. O conteúdo da FAQ está no HTML inicial. As descrições e links usam afirmações verificáveis sem promessa de posição. [Google Search Central](https://developers.google.com/search/docs/appearance/ai-features) · [Google-Extended](https://developers.google.com/crawling/docs/google-extended) · [Rastreadores OpenAI](https://developers.openai.com/api/docs/bots)

### Search Console

O ficheiro de verificação oficial respondeu HTTP 200 e está incluído no artefacto internacional. O acesso à propriedade e os relatórios internos ficaram por verificar. Depois da F4-B, entrar na propriedade existente do domínio `velksgroup.com`, confirmar a verificação em Definições, submeter [sitemap.xml](https://velksgroup.com/sitemap.xml) e inspecionar `/pt/`, `/en/`, a FAQ, os serviços prioritários e os artigos novos. Monitorizar indexação, canonicals, erros e redirecionamentos nas semanas seguintes. [Instruções Search Console](https://support.google.com/webmasters/answer/9008080)

## Segurança, privacidade e funcionalidade

- A configuração do pacote internacional conserva HSTS, X-Frame-Options, nosniff, Referrer-Policy e Permissions-Policy. O CSP usa hashes para os scripts inline autorizados. A lista de indexáveis e o teste HTTP excluem laboratório, painel, script editorial e rascunhos. O Preview conserva autenticação e noindex.
- A página anterior tinha Vercel Analytics no cliente legado e rewrite de `/orion/api/*` para o widget. O candidato usa o destino ORION externo aprovado e fluxos comerciais por links. Analytics e a API do widget legado não entram no pacote internacional. Antes da promoção, confirmar que nenhum parceiro usa esse endpoint como integração externa. Nenhuma nova telemetria foi ativada.
- Cookie funcional de idioma e preferência local de tema. O widget Zaask existente solicita um recurso público externo. Os destinos de WhatsApp são construídos no browser e a pessoa confirma o envio no serviço de destino.
- A auditoria npm do worktree devolveu 12 avisos, incluindo um crítico em `proxy-addr` no ecossistema do servidor legado e avisos em ferramentas de build, como Vite. O pacote de produção preparado serve ficheiros estáticos e funções empacotadas para Node, sem Express, `proxy-addr` ou servidor de desenvolvimento. Manter a revisão de dependências para o entorno de desenvolvimento. Nenhuma credencial foi adicionada ao código ou ao pacote.
- Os seis diálogos do footer mantêm o texto e a configuração de origem. A FAQ distingue venda de dados do tratamento por prestadores. A identidade registada, os critérios de retenção e o controlo do tratamento requerem validação institucional. [Matriz de evidências](./VELKS_ENTITY_AUTHORITY.md)

## Testes e desempenho

- Lint, build Preview, build internacional e git diff --check concluídos. 43 testes técnicos passaram, incluindo 100 páginas indexáveis e os 36 artigos.
- Chrome emulado, mobile/tablet/desktop, quatro idiomas, Dark/Light. 32 combinações F4-A passaram para Header, Redes Sociais e FAQ.
- Regressões em Chrome concluídas. A homepage passou 32 percursos completos sem frames vazios, erros JS ou de rede. Os 14 cards foram testados em 80 combinações desktop de altura, tema e idioma. Header contextual passou os quatro idiomas e mudanças repetidas. As 13 landing pages passaram os testes de interação, 208 verificações comerciais e os respetivos destinos. O Insights passou 16 combinações de viewport, idioma e tema, com nove artigos por idioma. A CTA verde, os seis estados da animação e os seis diálogos legais foram confirmados no Preview em 16 combinações autenticadas. Os testes de contactos inspecionaram os destinos e os formulários sem enviar mensagens.
- Em 13 serviços PT-PT por largura, tema claro, o LCP mediano local registado foi 200 → 136 ms a 390 px e 168 → 156 ms a 1440 px. O CLS máximo ficou em 0 no mobile e aproximadamente 0,00048 no desktop nas duas amostras. As medições são de Chrome emulado e sensíveis a cache e tempos de execução. O JavaScript comum do Preview passou de 74,66 para 75,78 kB gzip (+1,12 kB).
- Imagens acrescentadas à distribuição estática responsiva. A maior capa de desktop pesa 297.200 bytes e a variante móvel 55.128 bytes. O emissor de build mantém o aviso de chunk maior que 500 kB. Cloud Vitals, dispositivos físicos, Safari/iOS e auditoria de campo ficaram por medir. Não foram registadas compras ou novos serviços pagos.

## Publicação e reversão após autorização F4-B

| Dado | Valor atualmente observado |
| --- | --- |
| Projeto oficial | `velksgroup-oficial`, `prj_Nq18DDizp1E6GsfI6MB9CAn02VJX` |
| Repositório e branch | `VelksGroup/velksgroup-oficial`, `main` |
| Commit publicado | `63da423eafeccb886b4d161ec78c3c7d1728ff48` |
| Deployment publicado | `dpl_7fp99dcxrx7Jzvg8FtRmGNsUkF27`, `velksgroup-oficial-am80lr673-velksgroups-projects.vercel.app` |
| Domínio | `https://velksgroup.com` |
| Runtime | Node 24.x. O builder Vercel local confirmou output estático, função de leitura e proxy. |
| Pacote verificável | `npm run build:international`, depois `node scripts/package-release.mjs`. O ficheiro RELEASE_COMMIT identifica a revisão. |

1. Confirmar a aprovação humana, os pontos de identificação e privacidade e a correspondência do ID do projeto oficial. Conservar o deployment anterior e o commit no histórico local.
2. Validar configuração de produção com o pacote dedicado, runtime Node 24, redirects, headers, firewall e variável de ambiente. Fazer uma prova privada do pacote internacional no ambiente autorizado antes de lhe atribuir a associação pública. O Preview F4-A valida a aplicação e a rota privada e o teste HTTP local valida a forma internacional.
3. Promover a revisão autorizada com o domínio explícito no projeto oficial. Manter DNS e propriedade Search Console. Validar primeiro domínio, raiz, 308s, 104 URLs, sitemap, verificação Google, CSP e conversão. A mudança de alias ocorre após a nova build validada e preserva o deployment anterior.
4. Em caso de erro, reatribuir os aliases ao deployment anterior através de Instant Rollback. Verificar HTTP 200, os antigos destinos e a verificação do Google antes de anunciar. Conciliar posteriormente branch e histórico de release. [Configuração Vercel](https://vercel.com/docs/project-configuration/vercel-json) · [Rollback Vercel](https://vercel.com/docs/deployments/rollback)

## Inventário local de preservação

| Pasta | Categoria e finalidade | Preservação |
| --- | --- | --- |
| `C:/Users/secre/Desktop/velksgroup-oficial-git` | A. Repositório Git oficial local, worktree da branch ui/velks-cta-polish-2026-09 no commit 229e331 ligado a origin. O commit publicado está presente no histórico. | Manter. |
| `C:/Users/secre/Desktop/velksgroup-rebranding-preview` | B. Worktree da release e documentação ativa. Tem referências visuais não rastreadas em public/rebranding/refs e caches locais excluídas do deployment. | Manter com os assets de referência protegidos. |
| `C:/Users/secre/Desktop/velksgroup-commerce-preview` | C. Futuro worktree, branch codex/velks-commerce-v2. | Executar apenas após a Release 1.0 publicada e validada, a partir do commit efetivamente publicado. Manter Preview privado operacionalmente separado. |
| `C:/Users/secre/Desktop/velksgroup-oficial-main/velksgroup-oficial-main` | D/E. Cópia histórica extraída, com código, assets e scripts avulsos, fora da lista de worktrees. | Preservar e comparar antes de arquivar. |
| `C:/Users/secre/Downloads/velksgroup-oficial-main.zip` | D. Arquivo histórico local identificado. | Preservar. |
| `C:/Users/secre/Desktop/velks-space` | F. Projeto ORION separado, Git próprio em codex/velks-noir, com mudanças e assets não rastreados. | Manter. Rever salvaguarda antes de qualquer reorganização. |
| `C:/Users/secre/Desktop/velks-space-backup-pre-demo` | D/F. Backup ORION anterior às demos, com Git inicializado e ficheiros por rastrear, incluindo código e assets. | Manter como backup. |
| `C:/Users/secre/Desktop/Fotos_Velks`, `C:/Users/secre/Desktop/VIDEOS&FOTOS SITE VELKS`, `C:/Users/secre/Desktop/post VELKS`, `C:/Users/secre/Desktop/PROPOSTAS COMERCIAIS VELKS`, `C:/Users/secre/Desktop/VELKS MODULOS` | Materiais de referência e operação, fora dos worktrees de publicação. | Manter. Confirmar recursos exclusivos antes de arquivar ou remover. |

O pacote oficial é publicado com o procedimento manual descrito na rotina editorial.
