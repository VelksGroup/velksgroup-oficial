import type { Locale } from './international';

export const faqUpdated = '2026-11-29';

export const faqMeta = {
  'pt-PT': { title:'Perguntas frequentes', description:'Conheça a VELKS Group e esclareça dúvidas sobre serviços digitais, produtos personalizados, contratação e proteção de dados.', search:'Pesquisar perguntas', all:'Todas', topics:'Categorias de perguntas', empty:'Nenhuma pergunta corresponde à pesquisa.', count:'Perguntas encontradas', updated:'Atualizado em', project:'Configurar projeto', sources:'Consultar também' },
  en: { title:'Frequently asked questions', description:'Get to know VELKS Group and find answers about digital services, custom products, proposals and data protection.', search:'Search questions', all:'All', topics:'Question categories', empty:'No questions match your search.', count:'Questions found', updated:'Updated on', project:'Configure project', sources:'See also' },
  fr: { title:'Questions fréquentes', description:'Découvrez VELKS Group et trouvez des réponses sur les services numériques, les produits personnalisés, les devis et la protection des données.', search:'Rechercher une question', all:'Toutes', topics:'Catégories de questions', empty:'Aucune question ne correspond à votre recherche.', count:'Questions trouvées', updated:'Mis à jour le', project:'Configurer mon projet', sources:'Voir aussi' },
  es: { title:'Preguntas frecuentes', description:'Conoce VELKS Group y resuelve tus dudas sobre servicios digitales, productos personalizados, presupuestos y protección de datos.', search:'Buscar preguntas', all:'Todas', topics:'Categorías de preguntas', empty:'Ninguna pregunta coincide con la búsqueda.', count:'Preguntas encontradas', updated:'Actualizado el', project:'Configurar proyecto', sources:'Consulta también' },
} satisfies Record<Locale, Record<string,string>>;
