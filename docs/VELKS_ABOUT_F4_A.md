# Sobre a VELKS · Aditamento II da F4-A

O candidato inclui a página institucional, a cronologia, a apresentação conjunta dos fundadores, os valores, a presença internacional e a abordagem comercial. O header apresenta Serviços, Produtos, Portfólio, Blog e Sobre. O footer liga à página e à FAQ através do espaço institucional existente.

| Idioma | Preview a publicar após autorização | URL canónico no artefacto internacional |
| --- | --- | --- |
| PT-PT | `/rebranding-preview/pt/sobre/` | `/pt/sobre/` |
| EN | `/rebranding-preview/en/about/` | `/en/about/` |
| FR | `/rebranding-preview/fr/a-propos/` | `/fr/a-propos/` |
| ES | `/rebranding-preview/es/nosotros/` | `/es/nosotros/` |

O espanhol utiliza o slug `nosotros` já reservado no registo central. O sitemap internacional passa a 104 URLs canónicos. O candidato contém HTML inicial localizado, título, descrição, Open Graph próprio, cartão X, canonical, hreflang recíproco e x-default para inglês. O grafo AboutPage referencia a Organization e os Person já usados no site. A fotografia conjunta é a imagem de partilha desta página. A fénix continua nas páginas que a utilizavam.

## Retrato

Foram comparadas três provas. O ImageGen preparou A, recorte transparente, e B, fundo de estúdio em carvão, violeta e dourado. A e B produziram ligeiras diferenças nos rostos e nos pormenores da fotografia. A solução C aproveita a moldura circular que já existia na fotografia para manter as expressões, o cabelo, o vestuário e os acessórios como fornecidos. O tratamento no site usa a moldura CSS e versões dimensionadas da imagem.

O original com a extensão efetiva `.jpeg` foi transferido para `brand/founders/velks-founders-original.jpeg`, fora da pasta pública, e a soma SHA-256 antes e depois coincide. As únicas imagens do retrato incluídas nas builds são os ficheiros otimizados na pasta `public/brand/founders`.

| Ficheiro | Dimensões | Peso |
| --- | --- | --- |
| `velks-founders-440.webp` | 440 × 440 | 30.504 bytes |
| `velks-founders-720.webp` | 720 × 720 | 61.592 bytes |
| `velks-founders-1120.webp` | 1120 × 1120 | 116.258 bytes |
| `velks-founders-social.jpg` | 1200 × 630 | 85.608 bytes |

As três variantes WebP preservam a fotografia conjunta. O JPG de partilha compõe o mesmo retrato com os nomes. As quatro versões foram gravadas sem EXIF, XMP ou GPS.

### Instruções usadas nas provas ImageGen

- **A** — Edit the supplied joint VELKS founders portrait. Remove only the existing black background, golden circle and decorative graph behind the people. Deliver a clean transparent alpha cutout of both people together at the original positions and crop. Keep all source subject pixels and likeness unchanged, especially the woman’s glasses, red hair, earrings, hand and outfit, and the man’s exact smile, beard, hair, clothes, hand and watch. Match edge strands with clean alpha and no halo. Keep the crop, pose and original lighting; no retouching, styling, reframing, text or new objects. This is a mask/extraction proof.
- **B** — Edit only the background of the supplied joint VELKS founders portrait. Remove the existing ring and illuminated graph and replace the background with a refined charcoal/plum studio setting with extremely restrained gold and violet optical reflections. Keep both founders together, same pose, crop, source facial features and expressions, glasses, hair, clothing, jewellery, watch, hands and lighting on the people. Do not redraw, retouch or enhance either person. Preserve natural hair edges. Editorial executive portrait, subtle background, no logos, text, props or decorative poster look.

## Afirmações institucionais

O percurso profissional começa em 2021, conforme o relato dos fundadores. A história, as áreas de atuação e os perfis profissionais são exibidos nos quatro idiomas. A ficha Jurídico no rodapé identifica o prestador efetivo.

## Validação do candidato

- A matriz de Chrome emulado cobre 360, 390, 768, 1024 e 1440 px, quatro idiomas e dois temas. Verifica navegação, mudança de idioma no mesmo documento, fotografia, ausência de overflow, CTA de configuração, destino WhatsApp e redução de movimento.
- O destino de WhatsApp foi verificado pelo URL. Os testes não enviaram mensagens.
- O Preview F4-A anterior já foi publicado e validado. A página Sobre está no candidato local e depende de autorização expressa para um único Preview privado de substituição. A F4-B mantém o gate da publicação oficial.
