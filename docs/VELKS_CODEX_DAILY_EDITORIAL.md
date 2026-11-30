# Rotina editorial temporária no Codex

A produção decorre em sessões manuais, com a automação do ChatGPT Work suspensa. A política editorial continua em [VELKS_EDITORIAL_INTELLIGENCE.md](./VELKS_EDITORIAL_INTELLIGENCE.md). O [guia de publicação](./VELKS_EDITORIAL_PUBLISHING.md) descreve a infraestrutura do futuro CMS.

1. Confirmar o worktree, o destino autorizado e o último checkpoint. Ler o inventário, as publicações existentes, o motor de serviços e as páginas comerciais citadas. Comparar intenção, pergunta principal e destinos antes de aprovar temas. Se um artigo já satisfaz a intenção, propor uma atualização em vez de publicar outro.
2. Pesquisar documentação primária e perguntas nas quatro línguas. Registar a consulta, o termo principal, termos secundários, o problema concreto do leitor e as ofertas efetivamente disponíveis. Identificar perguntas e hipóteses de procura sem atribuir volumes ou posições.
3. Preparar três temas por lote, um de serviços, um de produtos e um de estratégia. Escrever PT-PT, EN, FR e ES com equivalência factual. Responder cedo, usar H2/H3 específicos, exemplos identificados, critérios de decisão, fontes datadas e um próximo passo. Usar datas efetivas, alt localizado, título SEO, descrição e slug próprios. Validar dados comerciais e jurídicos aplicáveis.
4. Gerar uma capa original por grupo com ImageGen. Rever a composição e produzir WebP 1600 × 900 e 640 × 360. Registar proveniência. Integrar na lista de capas aceites pelo modelo editorial.
5. Usar um groupId estável e uma chave idempotente por variante. Adicionar entradas ao mecanismo atual. Resolver ligações por ID para destinos publicados, usar apenas âncoras confirmadas e testar a pré-seleção do Conversion Center. Confirmar o destaque, artigos recentes, filtros, pesquisa, paginação e recomendações. Preservar o desenho e as matérias aprovadas.
6. Atualizar o inventário, os lotes JSON até 12 entradas, as capas e o manifesto editorial. Verificar HTML inicial, canonical, hreflang e x-default no candidato, BlogPosting, sitemap e 404. Validar PT-PT, EN, FR e ES, desktop/mobile, tema claro/escuro e funcionamento com as variáveis Supabase ausentes.
7. Preparar uma adaptação útil para Medium, Substack ou Quora. Usar a URL de produção prevista como referência interna. Só distribuir após confirmar HTTP 200 no domínio oficial e autorização para o canal.
8. Executar lint, as duas builds, os testes editoriais e internacionais, as regressões relevantes e git diff --check. Empacotar com o script do Preview, validar o destino e aguardar a autorização aplicável para publicar. Após um Preview autorizado, verificar a proteção da Vercel, noindex e as páginas com sessão autenticada.

## Retoma futura do CMS

Os registos estáticos representam as edições aprovadas neste repositório. Os [lotes de importação 1](./VELKS_EDITORIAL_EXPORT_1.json) e [2](./VELKS_EDITORIAL_EXPORT_2.json) são payloads de rascunho. O [manifesto](./VELKS_EDITORIAL_EXPORT_MANIFEST.json) conserva datas, revisões, chaves e caminhos das capas. Manter as capas estáticas no build ou mapear e verificar o Storage no ambiente aprovado.

Antes de importar, comparar groupId, locale, slug, revisão e idempotencyKey com o estado atual. Se a base de teste tiver sido preenchida a partir da mesma seed, omitir as variantes idênticas. Usar revisões esperadas para atualizações aprovadas. Preservar datas históricas via migração supervisionada se necessário. O painel aplica datas de publicação próprias às novas transições e a importação normal guarda rascunhos. Validar papéis, RLS, Storage, relógio, publicação, despublicação e cache antes de qualquer piloto. Ativar o Work ou o CMS apenas na fase autorizada.

## Publicação editorial na Release 1.0

Depois de publicada e validada a Release 1.0, iniciar cada lote editorial numa branch dedicada a partir do SHA público confirmado na Vercel e atualizado em origin/main. Confirmar que o commit de base inclui o pacote internacional e o último lote publicado. Trabalhar no repositório oficial e conservar a produção manual de três artigos originais por dia de produção, cada um em PT-PT, EN, FR e ES.

Restringir o diff à seed editorial, às capas, aos manifestos e à documentação do lote. O sitemap e as alternativas derivam do inventário publicado. Rever o diff face a origin/main e reverificar slugs, IDs idempotentes, links e imagens. Testar a versão estática sem Supabase em Preview privado e a build internacional local. Registar o SHA e esperar a autorização de publicação aplicável ao lote. Preparar o pacote oficial local, verificar o commit e integrar apenas esse lote na branch oficial. A publicação é manual e usa um único deployment, preparado antes da associação ao domínio. Validar os artigos no domínio público e atualizar o inventário com as URLs efetivamente publicadas.

A branch Commerce parte do SHA publicado e evolui num worktree próprio. A integração editorial parte sempre da revisão que está em produção. Se Commerce precisar de conteúdos mais recentes, atualizar o seu worktree a partir da revisão oficial depois de publicar a edição. A operação editorial continua manual, com Work e Supabase inativos.

### Pacote oficial

O repositório é público. O ficheiro local ignorado .env.velks-legal.local fornece VELKS_LEGAL_ADDRESS e VELKS_LEGAL_TAX_ID à build internacional. Obter esses valores do responsável pela publicação e preservar o seu âmbito no diálogo Jurídico. O build de Preview pode funcionar sem esses campos.

O vercel.json impede o deploy Git automático de main para evitar que a configuração de Preview substitua o site oficial. Executar npm run build:international, gerar o pacote com scripts/package-release.mjs e ligar a pasta temporária ao projeto oficial. Construir com a CLI em modo produção. Usar um único deploy pré-compilado de produção sem alias, validar o endereço de preparação e promover o mesmo deployment para o domínio oficial. Preservar a referência à produção anterior para eventual rollback.
