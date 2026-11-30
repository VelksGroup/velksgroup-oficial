import type { ArticleInput } from '../model.ts';

export const callsArticles: ArticleInput[] = [
  {
    "locale": "pt-PT",
    "slug": "rececionista-ia-chamadas-fora-do-horario",
    "title": "Quanto custa perder uma chamada? Um guia de atendimento fora do horário",
    "excerpt": "Calcule o que fica por responder e descubra onde uma rececionista IA pode registar pedidos, encaminhá-los e ajudar a equipa a dar seguimento.",
    "cover": {
      "src": "/insights/covers/after-hours-calls-1600.webp",
      "small": "/insights/covers/after-hours-calls-640.webp",
      "alt": "Telemóvel com uma chamada a entrar num balcão de receção ao anoitecer."
    },
    "metaTitle": "Rececionista IA e chamadas fora do horário | VELKS Insights",
    "metaDescription": "Calcule o que fica por responder e descubra onde uma rececionista IA pode registar pedidos, encaminhá-los e ajudar a equipa a dar seguimento.",
    "tags": [
      "rececionista IA",
      "atendimento telefónico com IA",
      "chamadas fora do horário",
      "qualificação de pedidos"
    ],
    "groupId": "after-hours-calls",
    "category": "ai",
    "cta": "receptionist",
    "serviceIds": [
      "receptionist",
      "paid",
      "web",
      "management"
    ],
    "productIds": [],
    "author": "velks-editorial",
    "idempotencyKey": "seed:after-hours-calls:pt-PT",
    "sources": [
      {
        "title": "Comissão Europeia — transparência em sistemas de IA",
        "url": "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
        "accessedAt": "2026-11-28"
      },
      {
        "title": "Comissão Europeia — princípios do RGPD",
        "url": "https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en",
        "accessedAt": "2026-11-28"
      }
    ],
    body: `Uma chamada perdida pode ser um pedido de orçamento, uma alteração de marcação ou uma pergunta que o cliente responderia em poucos segundos. O custo depende do motivo da chamada e de quanto demora a devolver o contacto. Uma rececionista IA pode atender nos períodos acordados, recolher os dados necessários e encaminhar cada pedido, desde que a empresa defina quem lhe dá seguimento.

## Calcule o custo com os seus próprios dados

Durante duas semanas, conte as chamadas não atendidas e registe a hora, se o número voltou a ligar e se a equipa devolveu a chamada. Separe os pedidos comerciais das perguntas administrativas e dos contactos repetidos. Compare dias equivalentes. Um sábado com uma promoção especial pode dizer pouco sobre uma terça-feira normal.

Num cenário hipotético, uma oficina identifica 12 chamadas únicas por devolver. Em 5, o cliente queria saber se havia vaga para revisão. Se a oficina costuma converter dois em cada cinco pedidos deste tipo e a margem média por revisão é 60 €, o valor indicativo dos dois trabalhos é 120 €. Use a sua margem e a taxa observada, registe a incerteza e evite tratar esse cálculo como faturação certa. Acrescente o tempo que a equipa gasta a recuperar o contexto de cada pedido.

## O que uma rececionista IA pode fazer?

A chamada segue para um atendimento configurado para o negócio. O sistema pode informar o horário a partir de uma fonte validada, pedir o nome e o contacto, identificar o motivo e preparar um resumo. A empresa define as regras. Um pedido de orçamento segue para a equipa comercial, uma alteração de marcação fica para a receção e uma questão fora da configuração passa para uma pessoa, quando o encaminhamento estiver disponível.

### Pergunte só o que ajuda a resolver o pedido

Numa empresa de manutenção, zona, tipo de imóvel e disponibilidade para contacto podem ser suficientes. Numa clínica, um pedido de retorno pode ser registado sem pedir sintomas. Se a frase do cliente for ambígua, peça uma confirmação curta. Se continuar ambígua, guarde o mínimo necessário e encaminhe a chamada para revisão humana.

O Regulamento Europeu da Inteligência Artificial prevê transparência para a interação direta com sistemas de IA, nas condições do artigo 50.º. Uma abertura simples identifica o atendimento automatizado e indica a opção humana disponível. Antes de tratar dados pessoais, confirme a finalidade, o acesso e o tempo de conservação. Se ponderar gravar ou transcrever, valide as obrigações aplicáveis à sua operação.

## Onde vale a pena começar?

Na restauração, o período de serviço ocupa a equipa precisamente quando chegam perguntas sobre reservas, menus e horários. Pode começar por disponibilizar informação aprovada e registar o pedido de retorno. Numa oficina, o caso inicial pode ser a recolha de pedidos de revisão, com identificação do veículo apenas quando necessária. Numa empresa de obras, pode bastar conhecer o concelho, o tipo de intervenção e a melhor hora para telefonar.

Peça a quem atende habitualmente para escrever as respostas mais frequentes e listar as exceções. Combine quem responde aos pedidos, em que prazo e por que canal. Uma promessa de retorno feita à noite só é útil se houver uma pessoa que consulte a fila na manhã seguinte. Inclua um destino de recurso para falhas de encaminhamento e confirme o comportamento quando a equipa estiver indisponível.

## Ligue o telefone ao resto da operação

Um [website](service:web) com horários, serviços e contactos claros reduz perguntas que a equipa pode responder de imediato por outros meios. Se usa [gestão de tráfego pago](service:paid), procure saber quantos pedidos de campanha são contactáveis e acompanhados. Avalie um [app de gestão](service:management) se os pedidos ficarem espalhados entre apontamentos e folhas de cálculo. Qualquer integração com ferramentas existentes deve ser confirmada para o seu caso.

### Teste com situações que incomodam a equipa

Simule um pedido normal, uma morada mal percebida, um serviço que não presta e uma transferência sem ninguém disponível. Inclua ruído, sotaques e chamadas curtas. Verifique se o pedido chega à pessoa certa, se o resumo tem dados suficientes e se a mensagem de retorno é exequível. Quando o sistema não souber responder, observe se consegue reconhecer o limite sem inventar disponibilidade ou valores.

Comece por um horário e uma categoria de pedido. Compare tempo de retorno, contactos úteis recuperados e pedidos que precisaram de correção. Peça feedback à equipa que assume a manhã seguinte. Só alargue o atendimento quando essa equipa conseguir gerir a fila com confiança.

## Qual é o próximo passo?

Escolha uma semana típica e anote em que momento o telefone fica sem resposta. Leve dois exemplos, uma pergunta simples e um pedido que precisa de seguimento, para avaliar a [Rececionista IA da VELKS](service:receptionist). A demonstração pode ajudar a verificar que informações recolher, quando encaminhar e quem fica responsável pelo contacto seguinte.`,
  },
  {
    "locale": "en",
    "slug": "ai-receptionist-after-hours-calls",
    "title": "What does a missed call cost? A guide to after-hours answering",
    "excerpt": "Work out which enquiries go unanswered and where an AI receptionist could capture details, route calls and help your team follow up.",
    "cover": {
      "src": "/insights/covers/after-hours-calls-1600.webp",
      "small": "/insights/covers/after-hours-calls-640.webp",
      "alt": "A smartphone showing an incoming call on a reception counter at dusk."
    },
    "metaTitle": "AI receptionist for after-hours calls | VELKS Insights",
    "metaDescription": "Work out which enquiries go unanswered and where an AI receptionist could capture details, route calls and help your team follow up.",
    "tags": [
      "AI receptionist",
      "after-hours call answering",
      "AI phone answering",
      "enquiry qualification"
    ],
    "groupId": "after-hours-calls",
    "category": "ai",
    "cta": "receptionist",
    "serviceIds": [
      "receptionist",
      "paid",
      "web",
      "management"
    ],
    "productIds": [],
    "author": "velks-editorial",
    "idempotencyKey": "seed:after-hours-calls:en",
    "sources": [
      {
        "title": "European Commission — AI transparency",
        "url": "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
        "accessedAt": "2026-11-28"
      },
      {
        "title": "European Commission — GDPR principles",
        "url": "https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en",
        "accessedAt": "2026-11-28"
      }
    ],
    body: `A missed call may be a quote request, a change to an appointment or a quick question about opening hours. Its cost depends on the reason for the call and how soon your team can respond. An AI receptionist can handle an agreed range of calls outside business hours, capture enough detail for follow-up and route enquiries to the right person.

## Estimate the cost using your own records

Start with two typical weeks. Count unanswered calls and note when they came in, whether the caller tried again and whether someone returned the call. Distinguish sales enquiries from administrative calls. Count repeated attempts from one person as a single contact, wherever you can establish that connection. A busy launch weekend can skew the picture, so record unusual events separately.

Imagine a garage with 12 distinct calls still to return. In five cases, the callers wanted a routine service. If the garage generally books two out of five comparable enquiries and earns a contribution of €60 per service, those two jobs are worth about €120 in potential contribution. Use your own observed rate and margin. Some people will already have booked elsewhere, and an enquiry may not lead to work. Include the time staff spend reconstructing the details before calling back.

## What does an AI receptionist do?

A configured call flow can answer from a verified list of opening hours, collect a name and callback number, and identify why the person is calling. It can pass a summary to your team or transfer a call where routing is available. Agree which requests go to sales, which go to reception and which need a person straight away. Specify what happens if the transfer goes unanswered.

### Collect enough to take the next step

A maintenance firm may need the postcode, type of property and a convenient callback time. A clinic can log a request for a call back without collecting medical details. If the system is uncertain what the caller said, a short confirmation can help. Ambiguous or sensitive calls should go to a person who can interpret the request.

The EU AI Act includes transparency requirements for direct interactions with AI systems under Article 50. A clear first sentence can tell callers that the answering service is automated and explain how to reach staff. Confirm what personal data is needed, who can access it and how long it is retained. Check the applicable rules before adding call recording or transcription.

## Decide where to start

During a restaurant's evening service, staff may be unable to break away to answer questions about opening hours and reservations. A first pilot could cover general information and callback requests. At a garage, the starting point might be collecting routine service enquiries. A building firm could ask where the property is, which kind of work is needed and when the caller can talk.

Ask the employees who normally take calls to list common questions and exceptions. Assign an owner to each kind of enquiry, choose a response target and agree where incoming messages will be checked. An overnight callback promise carries little value if nobody sees the request the next morning. Run through the handover with the person who will make those calls.

## Connect answering to the rest of the business

A [professional website](service:web) can give customers current hours, service information and contact options before they call. When using [paid advertising](service:paid), review whether leads turn into conversations your team can handle. If requests are split across spreadsheets and scraps of paper, a [management app](service:management) can help you assess a shared workflow. Check compatibility with your existing tools before assuming any integration.

### Use your awkward calls as test cases

Try a straightforward enquiry, a street name the system hears wrong, a service you do not offer and a transfer when nobody is available. Include background noise, different accents and a caller who speaks in short fragments. Check the accuracy of the summary, whether the right colleague received it and whether the stated callback window is achievable. An uncertain answer should lead to clarification or handover.

Run the pilot for one call type and one time window. Record response time, usable enquiries and the number of records staff need to correct. Ask your team which prompts cause confusion. Expand after they can keep up with the queue and agree that the call records support their work.

## Take two examples into a demonstration

Pick a typical shift when the phone often goes unanswered. Bring a simple question and a request that needs follow-up to a discussion about the [VELKS AI Receptionist](service:receptionist). Work through the greeting, the minimum details to collect and which team member receives each request. That gives you a concrete way to judge whether after-hours answering fits your business.`,
  },
  {
    "locale": "fr",
    "slug": "receptionniste-ia-appels-hors-horaires",
    "title": "Combien coûte un appel manqué ? Organiser l’accueil téléphonique hors horaires",
    "excerpt": "Évaluez les demandes restées sans réponse et découvrez comment un réceptionniste IA peut recueillir, orienter et transmettre les appels à votre équipe.",
    "cover": {
      "src": "/insights/covers/after-hours-calls-1600.webp",
      "small": "/insights/covers/after-hours-calls-640.webp",
      "alt": "Téléphone affichant un appel entrant sur un comptoir d’accueil à la tombée de la nuit."
    },
    "metaTitle": "Réceptionniste IA et appels hors horaires | VELKS Insights",
    "metaDescription": "Évaluez les demandes restées sans réponse et découvrez comment un réceptionniste IA peut recueillir, orienter et transmettre les appels à votre équipe.",
    "tags": [
      "réceptionniste IA",
      "accueil téléphonique automatisé",
      "appels hors horaires",
      "qualification des demandes"
    ],
    "groupId": "after-hours-calls",
    "category": "ai",
    "cta": "receptionist",
    "serviceIds": [
      "receptionist",
      "paid",
      "web",
      "management"
    ],
    "productIds": [],
    "author": "velks-editorial",
    "idempotencyKey": "seed:after-hours-calls:fr",
    "sources": [
      {
        "title": "Commission européenne — transparence de l’IA",
        "url": "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
        "accessedAt": "2026-11-28"
      },
      {
        "title": "Commission européenne — principes du RGPD",
        "url": "https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en",
        "accessedAt": "2026-11-28"
      }
    ],
    body: `Un appel manqué peut correspondre à une demande de devis, à un changement de rendez-vous ou à une question rapide sur vos horaires. Son coût dépend du motif de l’appel et du délai de rappel. Un réceptionniste IA peut répondre sur des créneaux convenus, recueillir les informations utiles et orienter la demande vers le bon interlocuteur.

## Estimez le coût à partir de vos appels

Choisissez deux semaines représentatives. Relevez l’heure des appels sans réponse, les tentatives répétées et les rappels effectués. Distinguez les demandes commerciales, les questions administratives et les appels de clients déjà suivis. Si votre établissement participe à un salon ou organise une promotion exceptionnelle, notez-le à part pour faciliter la comparaison.

Prenons l’exemple d’un garage. Il lui reste 12 personnes à rappeler, dont cinq souhaitent un entretien courant. Si deux demandes comparables sur cinq débouchent habituellement sur un rendez-vous, avec une marge de 60 € par intervention, ces deux interventions représentent un potentiel de 120 €. Ce calcul donne un ordre de grandeur. Certains clients auront trouvé un autre garage ou reporté leur projet. Ajoutez le temps que votre équipe consacre à reconstituer chaque demande avant de rappeler.

## Que fait un réceptionniste IA ?

L’accueil répond à partir des informations validées par l’entreprise. Il peut indiquer les horaires, demander un nom et un numéro de rappel, identifier le sujet puis transmettre un résumé. Si le transfert est prévu, l’appel peut être redirigé vers un interlocuteur disponible. Précisez la marche à suivre lorsqu’une demande sort du cadre ou que personne ne répond au transfert.

### Recueillez les informations utiles à la suite

Une société de maintenance peut demander la commune, le type de bâtiment et un créneau de rappel. Une clinique peut enregistrer une demande de rappel sans recueillir de symptômes. Si la personne prononce un nom de rue difficile à comprendre, une courte reformulation permet de vérifier l’information. En cas de doute persistant, transmettez la demande à une personne.

Le règlement européen sur l’intelligence artificielle prévoit une obligation de transparence pour certaines interactions directes avec un système d’IA, dans les conditions de l’article 50. Dès l’accueil, indiquez que le service est automatisé et précisez comment joindre l’équipe. Définissez quelles données personnelles sont nécessaires, qui peut les consulter et combien de temps elles seront conservées. Vérifiez les obligations applicables avant d’enregistrer ou de transcrire les appels.

## Choisissez un créneau et un motif d’appel

Dans un restaurant, l’équipe en plein service peut manquer des questions sur les horaires ou les réservations. Un premier essai peut répondre aux questions courantes et transmettre les demandes de rappel. Un atelier automobile peut commencer par les demandes d’entretien. Une entreprise de bâtiment peut relever la commune, la nature des travaux et l’heure à laquelle contacter le prospect.

Demandez aux personnes qui assurent l’accueil de lister les questions habituelles et les exceptions. Décidez qui reprend les demandes, à quel moment et dans quel outil. Un engagement pris à 21 heures n’a de valeur que si quelqu’un voit le message le lendemain. Prévoyez un chemin de secours les jours fériés et en cas d’indisponibilité de l’équipe.

## Reliez l’accueil aux autres points de contact

Un [site internet](service:web) peut présenter les services, les horaires et les coordonnées avant même que le client décroche son téléphone. Si vous utilisez la [publicité payante](service:paid), examinez le parcours depuis la campagne jusqu’au premier échange. Lorsque les demandes se perdent entre plusieurs fichiers, une [application de gestion](service:management) peut centraliser le suivi. Vérifiez les possibilités d’intégration avec vos outils avant de les inclure dans le projet.

### Testez aussi les cas difficiles

Simulez un appel banal, une adresse mal comprise, un service qui ne figure pas au catalogue et un transfert sans réponse. Essayez plusieurs accents et un environnement bruyant. Vérifiez que le motif transmis est exact, que le bon collègue reçoit le message et que le délai annoncé reste possible. Une demande floue doit conduire à une vérification ou à une intervention humaine.

Sur le premier créneau testé, suivez le délai de rappel, le nombre de demandes exploitables et celles que l’équipe doit corriger. Faites le point avec la personne qui ouvre la file chaque matin. Si le suivi est fiable et que le volume reste gérable, élargissez progressivement le périmètre.

## Préparez votre démonstration

Choisissez un moment où votre standard est souvent indisponible. Apportez un exemple de question simple et une demande commerciale à reprendre. Avec le [Réceptionniste IA de VELKS](service:receptionist), vous pourrez examiner le message d’accueil, les informations à recueillir et le relais vers votre équipe pour ces deux situations.`,
  },
  {
    "locale": "es",
    "slug": "recepcionista-ia-llamadas-fuera-de-horario",
    "title": "¿Cuánto cuesta perder una llamada? Atención telefónica fuera de horario",
    "excerpt": "Calcula qué solicitudes quedan pendientes y descubre cómo un recepcionista con IA puede registrar, derivar y facilitar el seguimiento de llamadas.",
    "cover": {
      "src": "/insights/covers/after-hours-calls-1600.webp",
      "small": "/insights/covers/after-hours-calls-640.webp",
      "alt": "Teléfono con una llamada entrante sobre un mostrador de recepción al atardecer."
    },
    "metaTitle": "Recepcionista IA y llamadas fuera de horario | VELKS Insights",
    "metaDescription": "Calcula qué solicitudes quedan pendientes y descubre cómo un recepcionista con IA puede registrar, derivar y facilitar el seguimiento de llamadas.",
    "tags": [
      "recepcionista IA",
      "atención telefónica automatizada",
      "llamadas fuera de horario",
      "clasificación de solicitudes"
    ],
    "groupId": "after-hours-calls",
    "category": "ai",
    "cta": "receptionist",
    "serviceIds": [
      "receptionist",
      "paid",
      "web",
      "management"
    ],
    "productIds": [],
    "author": "velks-editorial",
    "idempotencyKey": "seed:after-hours-calls:es",
    "sources": [
      {
        "title": "Comisión Europea — transparencia de la IA",
        "url": "https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai",
        "accessedAt": "2026-11-28"
      },
      {
        "title": "Comisión Europea — principios del RGPD",
        "url": "https://commission.europa.eu/law/law-topic/data-protection/information-business-and-organisations/principles-gdpr_en",
        "accessedAt": "2026-11-28"
      }
    ],
    body: `Una llamada perdida puede ser una solicitud de presupuesto, un cambio de cita o una pregunta breve sobre el horario. Su coste depende del motivo y del tiempo que tarde la empresa en devolverla. Un recepcionista con IA puede atender en franjas acordadas, recoger los datos necesarios y derivar la solicitud a la persona responsable.

## Calcula el coste con tus propios registros

Revisa dos semanas representativas. Apunta la hora de las llamadas sin respuesta, cuántas eran intentos repetidos y cuáles devolvió el equipo. Separa las consultas comerciales de los trámites administrativos. Si hubo una promoción especial, una avería o un festivo, anótalo para no comparar la actividad de ese día con la de una jornada cualquiera.

Imagina un taller con 12 personas pendientes de recibir respuesta. Cinco preguntaron por una revisión. Si normalmente se concretan dos de cada cinco solicitudes parecidas y cada revisión deja un margen de 60 €, esos dos trabajos representan un margen potencial de 120 €. Usa tus tasas observadas y añade el tiempo que dedica el personal a reconstruir cada caso. Parte de los clientes habrá encontrado otra solución cuando llegue el momento de llamarles.

## ¿Qué puede hacer un recepcionista con IA?

La llamada pasa a un flujo configurado para la empresa. El sistema puede dar información verificada sobre los horarios, pedir un nombre y un número de contacto e identificar el motivo. Después prepara un resumen o transfiere la llamada si esa opción está disponible. Define qué atiende recepción, qué llega a ventas y qué situaciones debe asumir una persona de inmediato.

### Recoge los datos que ayuden a dar el siguiente paso

Una empresa de mantenimiento puede necesitar el municipio, el tipo de inmueble y una hora de contacto. Una clínica puede registrar una petición de devolución de llamada sin recopilar síntomas. Si el sistema tiene dudas sobre un nombre o una dirección, conviene confirmar el dato con una pregunta corta. Si la respuesta sigue siendo ambigua, traslada la solicitud a una persona.

El Reglamento Europeo de Inteligencia Artificial establece requisitos de transparencia para la interacción directa con sistemas de IA en las condiciones del artículo 50. Informa al principio de que la atención es automatizada e indica cómo contactar con el equipo. Define qué datos personales necesitas, quién puede verlos y cuándo se eliminan. Comprueba las obligaciones aplicables antes de incorporar grabaciones o transcripciones.

## Empieza por una franja y un motivo

En un restaurante, el personal ocupado con el servicio puede perder preguntas sobre reservas y horarios. Un primer ensayo podría responder las preguntas habituales y recoger peticiones de contacto. Un taller puede empezar por las revisiones. Una empresa de reformas puede pedir la zona, la intervención que interesa y el mejor momento para hablar.

Pide a quienes atienden normalmente el teléfono que anoten las preguntas comunes y sus excepciones. Asigna responsables y plazos de respuesta. Decide dónde se consultarán los avisos y qué pasa si no hay nadie disponible para recibir una llamada. De poco sirve ofrecer un contacto al día siguiente si el aviso no llega a la persona que abre la oficina.

## Conecta el teléfono con el resto del negocio

Un [sitio web profesional](service:web) puede mostrar horarios, servicios y datos de contacto antes de que el cliente llame. Si utilizas [publicidad de pago](service:paid), revisa cuántas solicitudes llegan a una conversación que el equipo pueda gestionar. Si los datos quedan dispersos, estudia una [aplicación de gestión](service:management) para centralizar el seguimiento. Confirma las integraciones disponibles para tu caso.

### Pon a prueba las llamadas que cuestan más

Simula una pregunta sencilla, una dirección mal entendida, un servicio que no ofreces y una transferencia sin respuesta. Incluye ruido de fondo, distintos acentos y respuestas muy breves. Comprueba que el resumen refleja el motivo, que lo recibe el compañero adecuado y que se puede cumplir el plazo anunciado. El sistema puede pedir una aclaración o derivar la llamada cuando no tenga información suficiente.

Durante el ensayo, mide el tiempo de devolución, los contactos aprovechables y los resúmenes que alguien tuvo que corregir. Pregunta al equipo si el formato del aviso le permite empezar a trabajar sin repetir toda la conversación. Amplía el alcance cuando la cola de llamadas se pueda gestionar con regularidad.

## Lleva dos ejemplos a una demostración

Identifica una franja en la que normalmente se quedan llamadas sin atender. Lleva una pregunta corriente y una solicitud que requiera seguimiento a la demostración de la [Recepcionista IA de VELKS](service:receptionist). Podrás revisar cómo se presenta el sistema, qué datos pide y quién recibe la solicitud pendiente.`,
  },
];
