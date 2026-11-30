import type { Locale } from './international';

export const academyPrivacy = {
  'pt-PT': {
    title: 'Privacidade da VELKS Academy',
    intro: 'Informação sobre a lista antecipada. Esta versão de demonstração não recolhe nem regista contactos da Academy.',
    back: 'Voltar à Academy',
    sections: [
      ['Finalidade e dados', 'O futuro canal destina-se a responder a pedidos de informação sobre o lançamento e a respetiva oferta. O contacto poderá incluir o número de WhatsApp, o nome de perfil e a mensagem que decidir enviar.'],
      ['Canal e prestadores', 'O canal previsto é o WhatsApp. Abrir a conversa não envia a mensagem. A entidade prestadora, o seu papel e eventuais transferências serão identificados antes da ativação.'],
      ['Consentimento e revogação', 'O pedido de informação não será usado como autorização para mensagens promocionais futuras. Qualquer consentimento promocional aplicável será separado e revogável através de um canal a confirmar.'],
      ['Responsável e conservação', 'A identificação jurídica do responsável, a base de tratamento e o prazo de conservação ou respetivos critérios aguardam confirmação antes da ativação do canal.'],
      ['Direitos e contacto', 'Conforme aplicável, pode pedir acesso, retificação, apagamento, limitação ou portabilidade dos dados, opor-se ao tratamento e retirar o consentimento. Pode também apresentar reclamação à autoridade competente. O canal formal de privacidade da Academy aguarda validação. Email institucional de referência: velksgroup@gmail.com.'],
    ],
  },
  en: {
    title: 'VELKS Academy privacy',
    intro: 'Information about the early interest list. This demo does not collect or register Academy contacts.',
    back: 'Back to the Academy',
    sections: [
      ['Purpose and data', 'The future channel is intended to answer questions about the launch and its offer. Contact may include your WhatsApp number, profile name and any message you choose to send.'],
      ['Channel and providers', 'WhatsApp is the proposed channel. Opening a conversation does not send a message. The provider, its role and any transfers will be identified before activation.'],
      ['Consent and withdrawal', 'A request for information will not authorise future promotional messages. Any applicable marketing consent will be separate and can be withdrawn through a channel to be confirmed.'],
      ['Controller and retention', 'The controller’s legal identity, the basis for processing and the retention period or criteria are subject to confirmation before activation.'],
      ['Rights and contact', 'Where applicable, you can request access, correction, erasure, restriction or portability, object to processing and withdraw consent. You may also complain to the relevant supervisory authority. The Academy privacy channel is pending validation. Institutional email for reference: velksgroup@gmail.com.'],
    ],
  },
  fr: {
    title: 'Confidentialité de la VELKS Academy',
    intro: 'Informations sur la liste d’intérêt. Cette démonstration ne collecte ni n’enregistre aucun contact pour l’Academy.',
    back: 'Retour à l’Academy',
    sections: [
      ['Finalité et données', 'Le futur canal servira à répondre aux demandes portant sur le lancement et son offre. Le contact pourra comprendre votre numéro WhatsApp, votre nom de profil et le message que vous choisissez d’envoyer.'],
      ['Canal et prestataires', 'WhatsApp est le canal envisagé. Ouvrir la conversation n’envoie aucun message. Le prestataire, son rôle et les éventuels transferts seront précisés avant activation.'],
      ['Consentement et retrait', 'Une demande d’information n’autorise pas l’envoi de futurs messages promotionnels. Le consentement promotionnel, s’il s’applique, sera distinct et révocable par un canal à confirmer.'],
      ['Responsable et conservation', 'L’identité juridique du responsable, la base du traitement et la durée ou les critères de conservation restent à confirmer avant activation.'],
      ['Droits et contact', 'Selon le cas, vous pouvez demander l’accès, la rectification, l’effacement, la limitation ou la portabilité, vous opposer au traitement et retirer votre consentement. Vous pouvez aussi saisir l’autorité compétente. Le canal dédié est à valider. Adresse institutionnelle de référence : velksgroup@gmail.com.'],
    ],
  },
  es: {
    title: 'Privacidad de VELKS Academy',
    intro: 'Información sobre la lista de interés. Esta demostración no recoge ni registra contactos de la Academy.',
    back: 'Volver a la Academy',
    sections: [
      ['Finalidad y datos', 'El futuro canal servirá para responder a consultas sobre el lanzamiento y su oferta. El contacto podrá incluir tu número de WhatsApp, el nombre del perfil y el mensaje que decidas enviar.'],
      ['Canal y proveedores', 'WhatsApp es el canal previsto. Abrir la conversación no envía el mensaje. El proveedor, su función y las posibles transferencias se identificarán antes de la activación.'],
      ['Consentimiento y retirada', 'Una solicitud de información no autoriza mensajes promocionales futuros. El consentimiento promocional, cuando corresponda, será separado y podrá retirarse por un canal pendiente de confirmar.'],
      ['Responsable y conservación', 'La identidad jurídica del responsable, la base del tratamiento y el plazo o criterios de conservación quedan pendientes de confirmación antes de la activación.'],
      ['Derechos y contacto', 'Según proceda, puedes solicitar acceso, rectificación, supresión, limitación o portabilidad, oponerte al tratamiento y retirar el consentimiento. También puedes reclamar ante la autoridad competente. El canal de privacidad de la Academy está pendiente de validación. Correo institucional de referencia: velksgroup@gmail.com.'],
    ],
  },
} satisfies Record<Locale, { title: string; intro: string; back: string; sections: [string, string][] }>;
