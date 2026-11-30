# VELKS Release 1.0 · Inventário de migração

Auditoria pública em 29 de novembro de 2026. O sitemap anterior enumera um URL canónico e seis variantes de idioma em query. Os elementos comerciais, o portfólio e os diálogos jurídicos existentes na página inicial usam âncoras ou diálogos, sem slugs jurídicos próprios. A propriedade Search Console fica no mesmo domínio.

| URL anterior | URL no candidato | Idioma | Intenção | Ação e HTTP esperado |
| --- | --- | --- | --- | --- |
| / | / | EN ou preferência do visitante | Entrada institucional | 200 com versão de referência para rastreadores. 307 conforme preferência para navegação. |
| /?lang=pt | /pt/ | PT-PT | Página inicial | 308, conserva os restantes parâmetros |
| /?lang=en | /en/ | EN | Página inicial | 308, conserva os restantes parâmetros |
| /?lang=fr | /fr/ | FR | Página inicial | 308, conserva os restantes parâmetros |
| /?lang=es | /es/ | ES | Página inicial | 308, conserva os restantes parâmetros |
| /?lang=it | /?lang=it | EN de referência | Variante italiana anterior | 200 com seletor. Tradução italiana ficou fora do escopo da release. |
| /?lang=de | /?lang=de | EN de referência | Variante alemã anterior | 200 com seletor. Tradução alemã ficou fora do escopo da release. |
| /robots.txt | /robots.txt | — | Orientação a rastreadores | 200, conserva regras e referência ao sitemap |
| /sitemap.xml | /sitemap.xml | — | Índice de URLs canónicos | 200, novo conjunto recíproco |
| /llms.txt | /llms.txt | EN | Referência institucional | 200, endereços e rotas atualizados |
| /googlefd52d6dbcc27681e.html | /googlefd52d6dbcc27681e.html | — | Verificação Google | 200, ficheiro preservado |
| /favicon.ico, /favicon-16x16.png, /favicon-32x32.png, /apple-touch-icon.png | Idêntico, novas referências HTML em /brand/ | — | Identidade técnica | 200, mantém compatibilidade dos destinos anteriores |
| /privacidade, /termos | Diálogos no footer localizado | PT-PT | Documentos legais | Manter HTTP 404 nos slugs anteriores inexistentes. Os controlos do footer abrem os documentos. |
| /manifest.webmanifest | — | — | PWA | 404, sem manifest anterior |
| /rebranding-preview/ | — | — | Laboratório privado | 404 no domínio público |
| /orion/api/* | https://www.velks.space/ para descoberta do produto | — | API legada do widget incorporado | Sem proxy no artefacto público. Verificar consumidores externos antes da promoção. |

A prioridade para uma rota explícita é o seu idioma. Na raiz, uma variante antiga suportada resolve diretamente para o URL final. A seguir vêm preferência manual, país, Accept-Language e inglês. A preservação temporária dos endereços italianos e alemães evita atribuir equivalências hreflang sem tradução correspondente. Validar o tratamento dessas duas URLs com a VELKS antes da publicação. Referência do inventário anterior. [Sitemap do website atualmente publicado](https://velksgroup.com/sitemap.xml)
