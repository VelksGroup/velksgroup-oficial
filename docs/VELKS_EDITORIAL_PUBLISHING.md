# VELKS Insights · Publicação editorial

> Decisão F3-A.1. O catálogo editorial usa os conteúdos do repositório para o Preview e para o candidato internacional. O Supabase remoto e a rotina Work estão suspensos. A [rotina manual do Codex](./VELKS_CODEX_DAILY_EDITORIAL.md) descreve a produção, a exportação em dois lotes e a retoma futura.

## Âmbito e estado

A ordem F3-A governou a implementação. O [manual editorial entregue pelo utilizador](./VELKS_EDITORIAL_INTELLIGENCE.md) governa as futuras execuções. Os anexos descrevem a tarefa e a política editorial. As fontes consultadas em artigos servem exclusivamente como evidência factual. A autopublicação e a release pública começam desligadas.

A implementação serve os três grupos iniciais em PT-PT, EN, FR e ES através de HTML no servidor. As páginas aprovadas usam a mesma infraestrutura do header, do footer e do Conversion Center. O endereço editorial antigo da Zaask do manual devolveu 404. O endereço atual presente no footer devolveu 200. O artigo usa a documentação de funcionamento da Zaask como fonte, sem atribuir parceria.

## Conteúdo, SSR e indexação

- O índice e os artigos usam o registo central `src/rebranding/routes.ts`. A função `api/editorial.ts` serve o conteúdo a partir do armazenamento. O shell partilhado é compilado pelo build e incluído no pacote. Bootstrap e CSS têm caminhos estáveis que apontam para os assets da build corrente.
- As páginas respondem com HTML completo. O JavaScript partilhado ativa o tema, o menu e os pedidos comerciais. Formulários GET e ligações de paginação funcionam sem scripts. O parser aceita parágrafos, H2/H3, listas simples, negrito e links HTTPS ou referências de serviço confirmadas. HTML arbitrário é tratado como texto.
- No Preview, todas as rotas editoriais usam `noindex, nofollow`, Vercel Authentication e `private, no-store`. Slugs inexistentes devolvem 404. Os slugs podem ser editados em rascunho. Um slug já publicado ou agendado permanece fixo nesta versão.
- O candidato internacional local inclui as versões completas com canonical, hreflang recíproco, x-default, Open Graph, Twitter e BlogPosting. O motor de release serve `/sitemap.xml` com o registo do site e as publicações atuais, além de `/insights-sitemap.xml` para o recorte editorial. A ligação dessas rotas ao ambiente público fica dependente da release autorizada. As publicações públicas requerem uma release separada. A rota de sitemap editorial de produção tem TTL de até 30 s e nunca lista rascunhos. O cache de conteúdo público aprovado tem a mesma janela máxima. Verificar crawler e políticas de produção na release, incluindo Googlebot e OAI-SearchBot. [Google Search Essentials](https://developers.google.com/search/docs/essentials/spam-policies) · [Google e IA](https://developers.google.com/search/docs/appearance/ai-features) · [OpenAI Crawlers](https://developers.openai.com/api/docs/bots)

## Piloto local

1. Executar `npm run build:preview`.
2. Fornecer localmente `VELKS_EDITORIAL_LOCAL_EMAIL` e `VELKS_EDITORIAL_LOCAL_PASSWORD` com senha única de teste de pelo menos 16 caracteres. `VELKS_EDITORIAL_LOCAL_DATABASE` pode nomear uma base isolada na pasta ignorada `.npm-cache`. Esta credencial de loopback atua como publisher apenas em teste.
3. Executar `npm run preview -- --host 127.0.0.1 --port 4176` e abrir `http://127.0.0.1:4176/rebranding-preview/admin/editorial/`. Utilizar sempre `127.0.0.1` para corresponder à origem aprovada.
4. Importar o [exemplo JSON](./VELKS_EDITORIAL_IMPORT.example.json) no painel. Para um piloto de publicação, preencher corpo, fontes e capa válidos, guardar, pré-visualizar e agendar no horário de Lisboa. Alterar a autopublicação somente na base local de teste. Testar a despublicação. `npm run test:editorial` repete o ciclo com relógio controlado e armazenamento SQLite durável. Ao pausar a autopublicação, os artigos já visíveis mantêm-se publicados. Horários vencidos durante a pausa voltam a rascunho ao retomar.
5. O painel valida MIME e tamanho, armazena capas pela hash dos bytes e mantém imagens de rascunhos acessíveis só a editores. Os pedidos usam cookie HttpOnly, SameSite Strict, verificação de origem, limites temporários e autorização por ação. A auditoria identifica operador e revisões.

## Verificação do pacote Vercel

O empacotador do Preview integra os módulos internos na função editorial antes da compilação da Vercel. Os rewrites aceitam caminhos com e sem a barra final. A validação do pacote deve carregar a função como JavaScript isolado, exercitar as 16 rotas editoriais e confirmar pesquisa, 404 e o estado do painel quando falta o armazenamento. Validar novamente essas rotas com uma sessão autenticada após o deploy.

## Ligação futura ao Supabase de teste

O conector disponível não identificou um projeto editorial dedicado autorizado. A migração em `supabase/migrations/20261128000100_velks_editorial.sql` passou em PostgreSQL local com estruturas de autenticação e Storage simuladas. Permanece por aplicar e validar na instância Supabase autorizada. Sem essa configuração, a função serve a seed do Preview em modo de leitura e o painel informa que o armazenamento está indisponível. Para um piloto remoto, confirme uma base **de teste** e autorização para aplicação da migração e configuração das variáveis. Use `VELKS_EDITORIAL_ENVIRONMENT=test`, `VELKS_EDITORIAL_SUPABASE_TEST_REF` e `VELKS_EDITORIAL_SUPABASE_PUBLISHABLE_KEY` apenas no ambiente Preview ligado ao teste. Configure também `VELKS_EDITORIAL_READER_EMAIL` e `VELKS_EDITORIAL_READER_PASSWORD` como segredos de servidor para uma conta `reader` dedicada e revogável. Esta conta apenas lê artigos e imagens publicáveis e protege a seed de teste contra leitura direta anónima no Supabase. Nunca use service_role nem exponha credenciais no browser.

Crie contas individuais fora do painel e associe os papéis `editor`, `publisher` ou `reader` em `velks_editorial.members`. Sem inscrição pública privilegiada. O editor importa e corrige rascunhos, enquanto o publisher controla as transições. Valide RLS e Storage, revogação, concorrência e idempotência na instância autorizada antes de promover este esquema. A revogação remove a associação de papel e termina a sessão no Supabase. O gate de release pública fica fechado no painel de teste.

A leitura de teste consulta o estado editorial consolidado. O limite inicial é 5.000 versões ou 30 MB de JSON. Antes de se aproximar desse volume, medir a leitura por idioma e evoluir o armazenamento de teste para consultas paginadas indexadas. Este piloto não contratou novos recursos pagos ou cron. O custo futuro depende de plano, DB, armazenamento, transferências, invocações e execução Work. Cada upload está limitado a 2 MB. As três capas completas com variantes ocupam cerca de 648 KB no total. [Preços do Supabase](https://supabase.com/pricing) · [Preços da Vercel](https://vercel.com/pricing)

## Configuração em ChatGPT Work

Usar o [prompt autocontido](./VELKS_EDITORIAL_WORK_PROMPT.md), o [contrato de importação](./VELKS_EDITORIAL_IMPORT.schema.json), o [exemplo](./VELKS_EDITORIAL_IMPORT.example.json) e o [inventário de URLs](./VELKS_EDITORIAL_URLS.json). Confirmar que o espaço Work tem uma sessão ou conector aprovado que acede ao painel protegido. Um piloto começa com um rascunho e verifica leitura, permissão, capa e importação. O operador `publisher` mantém a aprovação das primeiras publicações. A capacidade de automatizar uma sessão autenticada ou gerar imagens deve ser verificada nesse piloto. Uma tarefa associada a ficheiros locais depende da disponibilidade da máquina e do app. A alternativa é preparar um pacote Markdown/JSON para importação assistida ou autorizar um runner dedicado mais tarde. [Tarefas agendadas no ChatGPT](https://learn.chatgpt.com/docs/automations)

## Proveniência das capas

Três fotografias originais, geradas com ImageGen nativo do Codex. Cada par em `public/insights/covers` partilha a composição e inclui master WebP 1600×900 e variante 640×360. O alt é localizado por artigo, sem ficcionar clientes.

- `website-social`: fotografia editorial de um atelier com portátil, telemóvel, coleção cerâmica e reflexos quentes. Interfaces sem marcas ou texto legível.
- `workwear`: mesa de atelier com peças de trabalho, amostras, bordado neutro, fita métrica e luz natural. Sem insígnias ou certificações.
- `acquisition`: empresária de costas a usar o telemóvel no estúdio com a rua do bairro ao fundo. Sem marcas ou métricas criadas para o artigo.
