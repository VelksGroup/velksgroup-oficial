# F3-A.1 · Investigação e prontidão editorial

## Intenções, termos e cobertura

Investigação qualitativa em 28 de novembro de 2026, complementada pela leitura do catálogo e dos três artigos da F3-A. O artigo Website ou redes sociais responde à escolha de canais. Fardamento personalizado trata o planeamento de vestuário. Zaask, Google e website próprio compara fontes de aquisição. A expansão foca atendimento telefónico, acesso à página de avaliações e organização do trabalho, respetivamente. Os termos abaixo orientam a redação. São hipóteses de pesquisa e não têm volumes atribuídos.

| Grupo | Pergunta e intenção | PT-PT | EN | FR | ES |
| --- | --- | --- | --- | --- | --- |
| after-hours-calls | Quanto custa não atender e que chamadas devo encaminhar? Avaliação de solução. | rececionista IA · atendimento telefónico · fora do horário | AI receptionist · after-hours call answering · call routing | réceptionniste IA · accueil hors horaires · qualification des appels | recepcionista IA · llamadas fuera de horario · derivación de llamadas |
| nfc-reviews | Como facilitar uma avaliação autêntica no Google no fim de um atendimento? Guia de implementação e compra. | placas NFC avaliações Google · QR Code · reputação local | Google review NFC signs · review QR code · local reputation | plaque NFC avis Google · QR code avis · fiche d’établissement | placas NFC reseñas Google · código QR reseñas · Perfil de Empresa |
| small-business-ai | Por que tarefa começar e como medir um piloto? Guia de decisão. | IA para pequenas empresas · automação de processos · gestão de stock | AI for small businesses · business process automation · stock workflows | IA pour les TPE/PME · automatisation des processus · gestion des stocks | IA para pymes · automatización de procesos · gestión de inventario |

## Fontes primárias

- Chamadas. Transparência e minimização de dados. [Comissão Europeia](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai) · [Comissão Europeia, princípios do RGPD](https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en)
- NFC. Ligação oficial, opiniões autênticas, incentivos e leitura por aproximação. [Ajuda do Google](https://support.google.com/business/answer/16816815?hl=en) · [Políticas do Google Maps](https://support.google.com/contributionpolicy/answer/7400114) · [NFC Forum](https://nfc-forum.org/uploads/nfc-forum-multi-purpose-tap-v1.pdf)
- IA nas pequenas empresas. Aplicação orientada ao trabalho e supervisão. [National AI Centre, via OECD.AI](https://api.oecd.ai/storage/policy-initiatives/Jun2026/117ojp24a81mqz8odv5-Guidance-for-AI-adoption-implementation-guidance_0_0.pdf) · [NIST](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence)

## Matriz de ligações

| Grupo | Destinos contextuais por ID | Conversão |
| --- | --- | --- |
| after-hours-calls | receptionist, paid, web, management | Rececionista IA pré-selecionada |
| nfc-reviews | profile, home:produtos. IDs associados reviewPlate e nfcCard. | NFC pré-selecionado |
| small-business-ai | receptionist, stock, management, custom, visualizer | Apps de Gestão pré-selecionado |

Os destinos comerciais e os 28 caminhos editoriais constam do [inventário localizado](./VELKS_EDITORIAL_URLS.json). As recomendações usam os artigos disponíveis no idioma, categoria e serviços partilhados. A categoria NFC remete ao catálogo de produtos e ao configurador.

## Derivados para futura distribuição

| Canal | Abordagem | URL PT prevista, ainda por publicar |
| --- | --- | --- |
| Medium | Publicar uma versão autónoma centrada no cálculo da margem e no protocolo de retorno, com exemplo hipotético e ligação para os testes de encaminhamento. | https://velksgroup.com/pt/blog/rececionista-ia-chamadas-fora-do-horario/ |
| Quora | Responder a uma pergunta concreta sobre placas NFC ou QR Code. Incluir a confirmação de endereço, a alternativa por câmara e o convite neutro. | https://velksgroup.com/pt/blog/placas-nfc-avaliacoes-google/ |
| Substack | Preparar uma nota operacional para gestores com uma tarefa, um responsável, uma métrica e um plano de reversão. | https://velksgroup.com/pt/blog/inteligencia-artificial-pequenas-empresas/ |

Distribuir após validação da URL pública e autorização do canal. As referências são fontes editoriais e sugestões de publicação.

## Prontidão da Release 1.0

O Preview consome as entradas versionadas pela função editorial e o candidato internacional gera HTML, sitemap e metadados de produção a partir das mesmas entradas. A pesquisa, os filtros e as recomendações no Preview funcionam por HTTP sem ligação remota a uma base. Não confundir o índice estático exportado com a função de pesquisa GET. Para a Release 1.0, validar o encaminhamento de pedidos GET com query para o renderer editorial e o sitemap no ambiente autorizado, ou disponibilizar pesquisa equivalente sobre a exportação. O candidato internacional atual é local. Confirmar política de indexação, links públicos, smoke test, revisão visual e autorização de produção nessa release. Supabase e Work ficam fora do caminho crítico de leitura.

## Capas ImageGen

| Grupo | Geração | Variantes |
| --- | --- | --- |
| Chamadas | exec-94ba3f7d-1155-4b1b-a52b-68fa480b7809.png | after-hours-calls, 1600 e 640 |
| NFC | exec-a7762582-ef8a-4720-bc50-bd767ca35d35.png | nfc-reviews, 1600 e 640 |
| IA nas pequenas empresas | exec-b14e49fd-7a69-4dc3-9f71-c06cb5e3251a.png | small-business-ai, 1600 e 640 |

Fotografias ilustrativas originais. A capa NFC ilustra um leitor por aproximação, sem QR Code ou representação de um produto inventariado especificamente fotografado.
