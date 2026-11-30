import type { Locale } from './messages';

type Copy = {
  back: string; choose: string; intro: string; unknown: string; reference: string; noPhoto: string; upload: string; replace: string;
  remove: string; fileHint: string; invalid: string; x: string; y: string; scale: string; quantity: string; notes: string;
  summary: string; removeSummary: string; quote: string; design: string; indicative: string; attach: string; artwork: string; pending: string; modes: readonly [string,string,string];
};

export const studioCopy: Record<Locale, Copy> = {
  'pt-PT': {
    back:'Voltar aos produtos', choose:'Produto', intro:'Prepare a sua personalização e peça um orçamento à nossa equipa.', unknown:'Escolha um produto do catálogo para começar.',
    reference:'Imagem de referência', noPhoto:'Imagem de referência indisponível', upload:'Carregar logótipo', replace:'Substituir logótipo', remove:'Remover logótipo',
    fileHint:'PNG, JPEG ou WebP até 10 MB e 32 megapíxeis.', invalid:'Não foi possível abrir a imagem. Verifique o formato e os limites indicados.',
    x:'Posição horizontal', y:'Posição vertical', scale:'Escala do logótipo', quantity:'Quantidade pretendida', notes:'Notas opcionais',
    summary:'Resumo do pedido', removeSummary:'Remover personalização do pedido', quote:'Pedir orçamento', design:'Pedir orçamento de design', indicative:'Pré-visualização indicativa. A composição final será confirmada no orçamento.',
    attach:'O ficheiro fica no navegador. Pode anexá-lo manualmente na conversa WhatsApp.', artwork:'Logótipo para anexar na conversa', pending:'A verificar ficheiro…',
    modes:['Personalização sujeita a confirmação de produção','Orçamento sob consulta','Serviço de design · apenas ficheiro técnico'],
  },
  en: {
    back:'Back to products', choose:'Product', intro:'Set up your customisation and request a quote from our team.', unknown:'Choose a catalogue product to get started.',
    reference:'Reference image', noPhoto:'Reference image unavailable', upload:'Upload logo', replace:'Replace logo', remove:'Remove logo',
    fileHint:'PNG, JPEG or WebP up to 10 MB and 32 megapixels.', invalid:'Could not open this image. Check the format and limits above.',
    x:'Horizontal position', y:'Vertical position', scale:'Logo scale', quantity:'Desired quantity', notes:'Optional notes',
    summary:'Request summary', removeSummary:'Remove customisation from request', quote:'Request a quote', design:'Request a design quote', indicative:'Indicative preview. The final artwork will be confirmed in the quote.',
    attach:'The file stays in your browser. You can attach it manually in the WhatsApp conversation.', artwork:'Logo to attach in the conversation', pending:'Checking file…',
    modes:['Customisation subject to production confirmation','Quote on request','Design service · technical file only'],
  },
  fr: {
    back:'Retour aux produits', choose:'Produit', intro:'Préparez votre personnalisation et demandez un devis à notre équipe.', unknown:'Choisissez un produit du catalogue pour commencer.',
    reference:'Image de référence', noPhoto:'Image de référence indisponible', upload:'Charger un logo', replace:'Remplacer le logo', remove:'Retirer le logo',
    fileHint:'PNG, JPEG ou WebP, jusqu’à 10 Mo et 32 mégapixels.', invalid:'Impossible d’ouvrir cette image. Vérifiez le format et les limites indiquées.',
    x:'Position horizontale', y:'Position verticale', scale:'Échelle du logo', quantity:'Quantité souhaitée', notes:'Notes facultatives',
    summary:'Récapitulatif de la demande', removeSummary:'Retirer la personnalisation', quote:'Demander un devis', design:'Demander un devis de création', indicative:'Aperçu indicatif. Le visuel final sera confirmé dans le devis.',
    attach:'Le fichier reste dans votre navigateur. Vous pouvez le joindre manuellement dans la conversation WhatsApp.', artwork:'Logo à joindre dans la conversation', pending:'Vérification du fichier…',
    modes:['Personnalisation sous réserve de confirmation de production','Devis sur demande','Service de création · fichier technique uniquement'],
  },
  es: {
    back:'Volver a los productos', choose:'Producto', intro:'Prepara la personalización y pide presupuesto a nuestro equipo.', unknown:'Elige un producto del catálogo para empezar.',
    reference:'Imagen de referencia', noPhoto:'Imagen de referencia no disponible', upload:'Cargar logotipo', replace:'Sustituir logotipo', remove:'Quitar logotipo',
    fileHint:'PNG, JPEG o WebP, hasta 10 MB y 32 megapíxeles.', invalid:'No se ha podido abrir la imagen. Comprueba el formato y los límites indicados.',
    x:'Posición horizontal', y:'Posición vertical', scale:'Escala del logotipo', quantity:'Cantidad deseada', notes:'Notas opcionales',
    summary:'Resumen de la solicitud', removeSummary:'Quitar la personalización', quote:'Pedir presupuesto', design:'Pedir presupuesto de diseño', indicative:'Vista previa orientativa. El diseño final se confirmará en el presupuesto.',
    attach:'El archivo se queda en tu navegador. Puedes adjuntarlo manualmente en la conversación de WhatsApp.', artwork:'Logotipo para adjuntar en la conversación', pending:'Comprobando archivo…',
    modes:['Personalización sujeta a confirmación de producción','Presupuesto bajo consulta','Servicio de diseño · solo archivo técnico'],
  },
};
