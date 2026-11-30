# VELKS · F2-C.1 · Refinamento comercial

Checkpoint inicial `b078809`. Âmbito de 13 serviços em PT-PT, EN, FR e ES. O catálogo conserva os IDs, slugs e destinos registados.

| Serviço | Alteração comercial |
| --- | --- |
| Websites (`web`) | IVA, pagamento 50/50 e manutenção opcional. |
| E-commerce (`ecommerce`) | IVA, pagamento 50/50 e acompanhamento técnico opcional. |
| Websites 3D (`web3d`) | IVA, pagamento 50/50, manutenção opcional e remoção da nota técnica no fecho. |
| Branding e Identidade Visual (`brand`) | IVA, pagamento 50/50 e pedido de identidade com produção física. |
| Google Business Profile (`profile`) | IVA, orçamento pontual ou gestão mensal e pedido específico de acompanhamento. |
| Gestão de Tráfego Pago (`paid`) | Atualização da faturação. O investimento publicitário e a gestão continuam distintos. |
| Gestão de Redes Sociais (`social`) | IVA, gestão mensal e pedido com canais, frequência, distribuição e orçamento facultativo. |
| Rececionista IA (`receptionist`) | IVA, setup e mensalidade, público-alvo de atendimento telefónico. |
| App Estoque AI (`stock`) | IVA, licença ou subscrição e configuração de catálogo e base de dados. |
| Apps de Gestão (`management`) | IVA, licença ou subscrição e público-alvo de gestão de equipas. |
| VELKS AI Visualizer 3D (`visualizer`) | IVA, licença sujeita a viabilidade técnica, subscrição gerida e referência junto do comparador. |
| Apps Personalizados (`custom`) | IVA, licença ou desenvolvimento com subscrição conforme a proposta. |
| Menus Digitais 3D (`menus`) | IVA, setup e mensalidade, menu digital, vídeo e proposta 3D e RA. |

## Componentes

- `CommercialFlexibility` apresenta a política de faturação e o modelo de pagamento em função do serviço e da contratação escolhida.
- `ApplicationContract` controla a contratação sem alterar o seletor funcional. A escolha expressa segue para o Conversion Center e para o pedido de WhatsApp. O contacto geral mantém a mensagem original até existir uma escolha expressa.
- `CommercialMicroConversions` prepara pedidos de orçamento sem guardar os dados dos campos. O visitante decide se envia a mensagem no WhatsApp.
- O teste de aceitação verifica HTML pré-renderizado, conteúdos comerciais, pagamentos, seletores, pedidos preenchidos e vazios, navegação por teclado e interação em viewport mobile emulada.

## Viabilidade comercial

A licença autónoma do Visualizer depende da confirmação das APIs, alojamento e infraestrutura no projeto concreto. O Preview demonstra o comparador com imagens de referência. Menus com modelos 3D e realidade aumentada são possibilidades a desenvolver à medida, sujeitas aos ativos e dispositivos acordados. Os direitos de licença, custos de terceiros, limites e condições contratuais são definidos na proposta.
