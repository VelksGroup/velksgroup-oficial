import { legalContent, type LegalDocumentType, type LegalSection } from '../legalContent';
import { velksContacts } from '../velksContacts';
import { localeCookie, type Locale } from './international';
import { velksProfiles } from './velksProfiles';

export const zaaskPreferenceKey = 'velks-zaask-consent';

type SiteLegalCopy = {
  privacy: LegalSection[];
  cookies: LegalSection[];
  terms: LegalSection;
  legal: LegalSection;
  zaask: { load: string; profile: string; preference: string };
};

const contact = velksContacts.email;
const zaaskProfile = velksProfiles.zaask;
const transferSources = [
  { label: 'Vercel', href: 'https://vercel.com/legal/dpa' },
  { label: 'Google', href: 'https://policies.google.com/privacy/frameworks' },
  { label: 'WhatsApp', href: 'https://www.whatsapp.com/legal/privacy-policy-eea' },
];

const copy: Record<Locale, SiteLegalCopy> = {
  'pt-PT': {
    privacy: [
      { heading: 'Âmbito e contacto', paragraphs: [
        'Lucca Farias Gagliardi, trabalhador independente estabelecido em Viseu, Portugal, é o responsável pelo tratamento. Exerce a atividade sob a marca VELKS Group.',
        'Para questões de privacidade e pedidos relativos aos seus dados, escreva para ' + contact + '.',
      ] },
      { heading: 'Pedidos de informação e orçamento', paragraphs: [
        'O configurador mantém no navegador o nome, as opções de projeto, o orçamento indicativo, a data e as notas que introduzir. Ao escolher abrir o WhatsApp, o navegador transmite o texto preparado ao WhatsApp. Pode revê-lo na conversa antes de o enviar. Os pedidos por e-mail ou telefone seguem igualmente o canal que escolher.',
        'Usamos os dados para responder, esclarecer o pedido e preparar a proposta. Quando o titular pede medidas pré-contratuais para si, aplica-se o artigo 6.º, n.º 1, alínea b) do RGPD. Quando escreve em nome de uma empresa ou faz uma consulta geral, o fundamento é o interesse legítimo em responder e gerir esse contacto profissional, nos termos da alínea f). A VELKS Group não vende nem comercializa os dados pessoais dos seus clientes.',
      ] },
      { heading: 'Alojamento e serviços externos', paragraphs: [
        'A Vercel aloja o site e trata dados técnicos como o IP e a página pedida para servir e proteger o site, com base no interesse legítimo nessa operação. A Google fornece as fontes necessárias à apresentação das páginas. O e-mail de contacto usa Gmail. Os dados técnicos são conservados pelo tempo necessário à operação, à segurança e ao diagnóstico conforme a função de cada serviço.',
        'O selo Zaask só é pedido mediante autorização, com base no consentimento. As ligações para WhatsApp, Google Maps, LinkedIn, Zaask e outros sites abrem serviços externos, sujeitos às políticas dos próprios fornecedores.',
      ] },
      { heading: 'Conservação dos pedidos', paragraphs: ['Os pedidos de orçamento que não resultem em contratação são conservados por um máximo de 12 meses contados desde o último contacto, salvo obrigação legal aplicável. Quando há contratação, os dados necessários são conservados durante a execução e pelos prazos exigidos pelas obrigações legais aplicáveis.'] },
      { heading: 'Transferências para fora do EEE', paragraphs: ['A Vercel prevê cláusulas contratuais-tipo da Comissão Europeia para transferências abrangidas pelo seu acordo de tratamento. A Google descreve decisões de adequação e cláusulas contratuais-tipo, incluindo o quadro UE–EUA quando aplicável. O WhatsApp descreve decisões de adequação e cláusulas contratuais-tipo para transferências no âmbito do seu serviço. Consulte os mecanismos e as cláusulas aplicáveis nas referências ou contacte o responsável para mais informações.'], links: transferSources },
      { heading: 'Os seus direitos', paragraphs: [
        'Pode pedir acesso aos dados, retificação, apagamento ou limitação e, quando aplicável, portabilidade ou oposição. Pode retirar a autorização do selo nas preferências de cookies e apresentar queixa à CNPD ou a outra autoridade de proteção de dados competente.',
      ], links: [{ label: 'CNPD', href: 'https://www.cnpd.pt/cidadaos/participacoes/' }] },
    ],
    cookies: [
      { heading: 'Preferências do site', paragraphs: [
        'Se escolher um idioma, o cookie ' + localeCookie + ' guarda essa opção durante 180 dias. A preferência de tema que selecionar é guardada no armazenamento local do navegador até a apagar. Em navegadores que já tenham uma preferência de idioma local deste site, essa preferência também pode ser lida.',
        'O site não carrega ferramentas de medição de audiência. Pode apagar as preferências nas definições do navegador e voltar a escolher idioma e tema nos respetivos controlos.',
      ] },
      { heading: 'Selo externo Zaask', paragraphs: [
        'O selo é opcional. Se autorizar o seu carregamento, a Zaask recebe o pedido da imagem e pode tentar gravar cookies de sessão. A preferência é guardada no navegador até ser retirada ou apagada. Pode retirar a autorização neste painel. Para apagar cookies anteriores da Zaask, use as definições do navegador.',
      ], links: [{ label: 'Perfil VELKS Group na Zaask', href: zaaskProfile }] },
    ],
    terms: { heading: '1. Utilização do site', paragraphs: [
      'O website apresenta a VELKS Group, as suas soluções e os seus contactos. Permite preparar e encaminhar pedidos de informação e orçamento. Um pedido não constitui encomenda, pagamento ou aceitação de uma proposta. As condições da contratação são comunicadas na proposta e, quando aplicável, no contrato.',
    ] },
    legal: { heading: '1. Informação sobre o site', paragraphs: [
      'Lucca Farias Gagliardi é o prestador efetivo deste site, trabalhador independente estabelecido em Viseu, Portugal, que opera sob a marca VELKS Group. Contacto público: ' + contact + '.',
      'VELKS Group é a marca comercial apresentada neste website. As partes, a faturação e as condições aplicáveis a cada serviço são indicadas na proposta e na documentação contratual.',
    ] },
    zaask: { load: 'Preferências do selo Zaask', profile: 'Perfil na Zaask', preference: 'Carregar o selo externo Zaask' },
  },
  en: {
    privacy: [
      { heading: 'Scope and contact', paragraphs: [
        'Lucca Farias Gagliardi, a self-employed professional established in Viseu, Portugal, is the data controller. He operates under the VELKS Group trading name.',
        'For questions about privacy or requests concerning your data, write to ' + contact + '.',
      ] },
      { heading: 'Enquiries and quote requests', paragraphs: [
        'The configurator keeps your name, project choices, indicative budget, date and notes in your browser. When you choose to open WhatsApp, your browser passes the prepared text to WhatsApp. You can review it in the chat before sending it. Email and phone enquiries use the channel you choose.',
        'We use the details to respond, clarify your requirements and prepare a proposal. If you request pre-contractual steps for yourself, Article 6(1)(b) GDPR applies. If you contact us on behalf of a business or make a general enquiry, our legitimate interest in responding and managing that contact is the basis under Article 6(1)(f). VELKS Group does not sell or trade its customers’ personal data.',
      ] },
      { heading: 'Hosting and external services', paragraphs: [
        'Vercel hosts the site and processes technical data such as IP addresses and requested pages to serve and secure it, based on the legitimate interest in operating the site. Google serves the fonts used to display the pages. The contact email uses Gmail. Technical data is kept for as long as needed to operate, secure and diagnose each service.',
        'The Zaask badge is loaded only with permission, based on consent. Links to WhatsApp, Google Maps, LinkedIn, Zaask and other sites open external services covered by those providers’ own policies.',
      ] },
      { heading: 'Retention of enquiries', paragraphs: ['Quote requests that do not result in an engagement are kept for up to 12 months after the last contact, unless a legal obligation applies. Where a contract is agreed, necessary data is kept for its performance and for the periods required by applicable law.'] },
      { heading: 'Transfers outside the EEA', paragraphs: ['Vercel provides European Commission standard contractual clauses for transfers covered by its data processing agreement. Google describes adequacy decisions and standard contractual clauses, including the EU–US framework where applicable. WhatsApp describes adequacy decisions and standard contractual clauses for its service. See the linked documents for the applicable mechanisms and clauses, or contact the controller for further information.'], links: transferSources },
      { heading: 'Your rights', paragraphs: [
        'You can request access, correction, erasure or restriction, and where applicable data portability or object to processing. You can withdraw permission for the badge in the cookie settings and lodge a complaint with the Portuguese CNPD or another competent data protection authority.',
      ], links: [{ label: 'CNPD', href: 'https://www.cnpd.pt/cidadaos/participacoes/' }] },
    ],
    cookies: [
      { heading: 'Website preferences', paragraphs: [
        'When you choose a language, the ' + localeCookie + ' cookie remembers your choice for 180 days. The theme you select stays in browser storage until you clear it. The site may also read your language preference if it was already stored locally.',
        'The site does not load audience analytics tools. You can clear your preferences in your browser settings and choose your language and theme again using the site controls.',
      ] },
      { heading: 'External Zaask badge', paragraphs: [
        'The badge is optional. If you allow it, Zaask receives the image request and may try to set session cookies. The permission stays in browser storage until withdrawn or cleared. You can withdraw it in this panel. Use your browser settings to clear any earlier Zaask cookies.',
      ], links: [{ label: 'VELKS Group on Zaask', href: zaaskProfile }] },
    ],
    terms: { heading: '1. Use of the website', paragraphs: [
      'The site introduces VELKS Group, its services and its contact channels. You can prepare and forward enquiries or quote requests. An enquiry is neither an order, a payment nor acceptance of a proposal. The proposal and, where applicable, the contract set out the terms of engagement.',
    ] },
    legal: { heading: '1. Website information', paragraphs: [
      'Lucca Farias Gagliardi operates this site as a self-employed professional established in Viseu, Portugal, under the VELKS Group trading name. Public contact: ' + contact + '.',
      'VELKS Group is the trading brand shown on this website. Each service proposal and its contractual documentation identify the parties, invoicing arrangements and applicable terms.',
    ] },
    zaask: { load: 'Zaask badge settings', profile: 'Zaask profile', preference: 'Load the external Zaask badge' },
  },
  fr: {
    privacy: [
      { heading: 'Champ d’application et contact', paragraphs: [
        'Lucca Farias Gagliardi, travailleur indépendant établi à Viseu, au Portugal, est le responsable du traitement. Il exerce sous le nom commercial VELKS Group.',
        'Pour toute question de confidentialité ou demande relative à vos données, écrivez à ' + contact + '.',
      ] },
      { heading: 'Demandes de renseignements et de devis', paragraphs: [
        'Le configurateur garde dans le navigateur le nom, les options du projet, le budget indicatif, la date et les notes que vous saisissez. Si vous choisissez d’ouvrir WhatsApp, le navigateur lui transmet le texte préparé. Vous pouvez le relire dans la conversation avant de l’envoyer. Pour les demandes par e-mail ou téléphone, le canal que vous choisissez s’applique.',
        'Nous utilisons ces données pour répondre à la demande, préciser le besoin et préparer un devis. L’article 6, paragraphe 1, point b) du RGPD s’applique aux mesures précontractuelles demandées par la personne concernée pour elle-même. Pour un contact au nom d’une entreprise ou une demande générale, la base est l’intérêt légitime à répondre et à gérer cette relation, au titre du point f). VELKS Group ne vend ni ne commercialise les données personnelles de ses clients.',
      ] },
      { heading: 'Hébergement et services externes', paragraphs: [
        'Vercel héberge le site et traite des données techniques telles que l’adresse IP et la page demandée pour fournir et sécuriser le site, sur la base de cet intérêt légitime. Google fournit les polices utilisées sur les pages. L’adresse de contact utilise Gmail. Les données techniques sont conservées le temps nécessaire au fonctionnement, à la sécurité et au diagnostic de chaque service.',
        'Le chargement du badge Zaask repose sur votre consentement. Les liens vers WhatsApp, Google Maps, LinkedIn, Zaask et d’autres sites ouvrent des services externes soumis aux politiques de leurs fournisseurs.',
      ] },
      { heading: 'Conservation des demandes', paragraphs: ['Les demandes de devis qui n’aboutissent pas à un contrat sont conservées pendant 12 mois au maximum à compter du dernier contact, sauf obligation légale applicable. En cas de contrat, les données nécessaires sont conservées pendant son exécution et selon les durées imposées par la loi applicable.'] },
      { heading: 'Transferts hors de l’EEE', paragraphs: ['Vercel prévoit les clauses contractuelles types de la Commission européenne pour les transferts couverts par son accord de traitement. Google décrit les décisions d’adéquation et les clauses contractuelles types, notamment le cadre UE–États-Unis lorsqu’il s’applique. WhatsApp décrit les décisions d’adéquation et les clauses contractuelles types pour son service. Consultez les références pour connaître les mécanismes et clauses applicables ou contactez le responsable pour en savoir plus.'], links: transferSources },
      { heading: 'Vos droits', paragraphs: [
        'Vous pouvez demander l’accès à vos données, leur rectification, leur effacement ou la limitation du traitement et, selon le cas, leur portabilité ou vous opposer au traitement. Vous pouvez retirer l’autorisation du badge dans les préférences de cookies et déposer une réclamation auprès de la CNPD portugaise ou d’une autre autorité compétente.',
      ], links: [{ label: 'CNPD', href: 'https://www.cnpd.pt/cidadaos/participacoes/' }] },
    ],
    cookies: [
      { heading: 'Préférences du site', paragraphs: [
        'Si vous choisissez une langue, le cookie ' + localeCookie + ' conserve ce choix pendant 180 jours. Le thème choisi reste enregistré dans le stockage local du navigateur jusqu’à son effacement. Le site peut aussi lire une préférence de langue déjà enregistrée localement.',
        'Le site ne charge aucun outil de mesure d’audience. Vous pouvez effacer les préférences dans les réglages du navigateur et choisir à nouveau votre langue et votre thème.',
      ] },
      { heading: 'Badge externe Zaask', paragraphs: [
        'Le badge est facultatif. Si vous autorisez son chargement, Zaask reçoit la demande d’image et peut tenter de déposer des cookies de session. Votre choix reste enregistré dans le navigateur jusqu’à son retrait ou son effacement. Vous pouvez le retirer dans ce panneau. Les réglages du navigateur permettent d’effacer les anciens cookies Zaask.',
      ], links: [{ label: 'Profil VELKS Group sur Zaask', href: zaaskProfile }] },
    ],
    terms: { heading: '1. Utilisation du site', paragraphs: [
      'Le site présente VELKS Group, ses solutions et ses coordonnées. Il permet de préparer et de transmettre une demande de renseignements ou de devis. Une demande ne vaut ni commande, ni paiement, ni acceptation d’une offre. Les conditions sont indiquées dans le devis et, le cas échéant, dans le contrat.',
    ] },
    legal: { heading: '1. Informations sur le site', paragraphs: [
      'Lucca Farias Gagliardi exploite ce site en tant que travailleur indépendant établi à Viseu, au Portugal, sous le nom commercial VELKS Group. Contact public : ' + contact + '.',
      'VELKS Group est la marque commerciale présentée sur ce site. Le devis et la documentation contractuelle indiquent les parties, les modalités de facturation et les conditions de chaque prestation.',
    ] },
    zaask: { load: 'Préférences du badge Zaask', profile: 'Profil Zaask', preference: 'Charger le badge externe Zaask' },
  },
  es: {
    privacy: [
      { heading: 'Ámbito y contacto', paragraphs: [
        'Lucca Farias Gagliardi, trabajador autónomo establecido en Viseu, Portugal, es el responsable del tratamiento. Ejerce su actividad bajo la marca VELKS Group.',
        'Para preguntas de privacidad o solicitudes sobre tus datos, escribe a ' + contact + '.',
      ] },
      { heading: 'Consultas y solicitudes de presupuesto', paragraphs: [
        'El configurador conserva en tu navegador el nombre, las opciones del proyecto, el presupuesto indicativo, la fecha y las notas que introduzcas. Al elegir abrir WhatsApp, el navegador le transmite el texto preparado. Puedes revisarlo en la conversación antes de enviarlo. Las consultas por correo electrónico o teléfono siguen el canal que elijas.',
        'Usamos los datos para responder, concretar tus necesidades y preparar una propuesta. Si solicitas medidas precontractuales para ti, se aplica el artículo 6.1.b del RGPD. Si nos escribes en nombre de una empresa o haces una consulta general, el fundamento es el interés legítimo en responder y gestionar el contacto conforme al artículo 6.1.f. VELKS Group no vende ni comercializa los datos personales de sus clientes.',
      ] },
      { heading: 'Alojamiento y servicios externos', paragraphs: [
        'Vercel aloja el sitio y trata datos técnicos como la dirección IP y la página solicitada para servir y proteger el sitio, con base en ese interés legítimo. Google sirve las fuentes usadas en las páginas. El correo de contacto utiliza Gmail. Los datos técnicos se conservan durante el tiempo necesario para el funcionamiento, la seguridad y el diagnóstico de cada servicio.',
        'El sello de Zaask solo se carga con tu permiso, sobre la base del consentimiento. Los enlaces a WhatsApp, Google Maps, LinkedIn, Zaask y otros sitios abren servicios externos sujetos a las políticas de sus proveedores.',
      ] },
      { heading: 'Conservación de las solicitudes', paragraphs: ['Las solicitudes de presupuesto que no se convierten en contrato se conservan durante un máximo de 12 meses desde el último contacto, salvo obligación legal aplicable. En caso de contratación, los datos necesarios se conservan durante su ejecución y durante los plazos exigidos por la normativa aplicable.'] },
      { heading: 'Transferencias fuera del EEE', paragraphs: ['Vercel incluye las cláusulas contractuales tipo de la Comisión Europea para las transferencias cubiertas por su acuerdo de tratamiento. Google describe las decisiones de adecuación y las cláusulas contractuales tipo, incluido el marco UE–EE. UU. cuando corresponda. WhatsApp describe las decisiones de adecuación y las cláusulas contractuales tipo para su servicio. Consulta los documentos enlazados o ponte en contacto con el responsable para conocer las garantías aplicables.'], links: transferSources },
      { heading: 'Tus derechos', paragraphs: [
        'Puedes solicitar acceso, rectificación, supresión o limitación del tratamiento y, cuando corresponda, portabilidad u oposición. Puedes retirar el permiso del sello desde las preferencias de cookies y presentar una reclamación ante la CNPD portuguesa u otra autoridad competente.',
      ], links: [{ label: 'CNPD', href: 'https://www.cnpd.pt/cidadaos/participacoes/' }] },
    ],
    cookies: [
      { heading: 'Preferencias del sitio', paragraphs: [
        'Si eliges un idioma, la cookie ' + localeCookie + ' conserva la selección durante 180 días. El tema seleccionado queda en el almacenamiento local del navegador hasta que lo borres. El sitio también puede leer una preferencia de idioma que ya estuviera guardada de forma local.',
        'El sitio no carga herramientas de medición de audiencia. Puedes borrar las preferencias en los ajustes de tu navegador y seleccionar de nuevo el idioma y el tema.',
      ] },
      { heading: 'Sello externo de Zaask', paragraphs: [
        'El sello es opcional. Si autorizas su carga, Zaask recibe la solicitud de la imagen y puede intentar guardar cookies de sesión. La elección se conserva en el navegador hasta que la retires o la borres. Puedes retirar el permiso en este panel. Borra las cookies anteriores de Zaask desde los ajustes de tu navegador.',
      ], links: [{ label: 'Perfil de VELKS Group en Zaask', href: zaaskProfile }] },
    ],
    terms: { heading: '1. Uso del sitio', paragraphs: [
      'El sitio presenta VELKS Group, sus soluciones y contactos. Permite preparar y remitir consultas o solicitudes de presupuesto. Una solicitud no constituye un pedido, un pago ni la aceptación de una propuesta. La propuesta y, cuando corresponda, el contrato recogen las condiciones.',
    ] },
    legal: { heading: '1. Información sobre el sitio', paragraphs: [
      'Lucca Farias Gagliardi presta los servicios de este sitio como trabajador autónomo establecido en Viseu, Portugal, bajo la marca VELKS Group. Contacto público: ' + contact + '.',
      'VELKS Group es la marca comercial que se presenta en este sitio. La propuesta y la documentación contractual identifican a las partes, la facturación y las condiciones de cada servicio.',
    ] },
    zaask: { load: 'Preferencias del sello Zaask', profile: 'Perfil en Zaask', preference: 'Cargar el sello externo de Zaask' },
  },
};

export function siteLegalDocument(locale: Locale, type: LegalDocumentType) {
  const existing = legalContent[locale === 'pt-PT' ? 'pt' : locale][type];
  const local = copy[locale];
  if (type === 'privacy' || type === 'cookies') return { ...existing, sections: local[type] };
  if (type === 'terms' || type === 'legal') return { ...existing, sections: [local[type], ...existing.sections.slice(1)] };
  return existing;
}

export function siteZaaskCopy(locale: Locale) {
  return copy[locale].zaask;
}
