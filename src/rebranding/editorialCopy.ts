export const editorialCopy = {
  'pt-PT': {
    description: 'Conhecimento, tecnologia e estratégia para empresas que querem liderar.',
    featured:'Em destaque', recent:'Artigos recentes', all:'Todas as categorias', search:'Pesquisar artigos', filter:'Filtrar', clear:'Limpar filtros',
    empty:'Não encontrámos artigos com estes critérios.', previous:'Anterior', next:'Seguinte', page:'Página', reading:'min de leitura', sources:'Fontes consultadas',
    articles:'Continuar a ler', services:'Soluções relacionadas', back:'Todos os artigos', notFound:'Artigo não encontrado',
    author:'Equipa VELKS Group', project:'Configurar o meu projeto', quote:'Pedir orçamento de fardamento',
    categories:{ web:'Websites e Comércio Digital', marketing:'Marketing e Visibilidade', ai:'IA e Automação', software:'Software e Gestão', brand:'Branding e Equipamento', strategy:'Estratégia Empresarial' },
  },
  en: {
    description:'Knowledge, technology and strategy for businesses that want to lead.',
    featured:'Featured', recent:'Latest articles', all:'All categories', search:'Search articles', filter:'Filter', clear:'Clear filters',
    empty:'No articles match these criteria.', previous:'Previous', next:'Next', page:'Page', reading:'min read', sources:'Sources',
    articles:'Keep reading', services:'Related services', back:'All articles', notFound:'Article not found',
    author:'VELKS Group editorial team', project:'Configure my project', quote:'Request a workwear quote',
    categories:{ web:'Websites and Digital Commerce', marketing:'Marketing and Visibility', ai:'AI and Automation', software:'Software and Management', brand:'Branding and Equipment', strategy:'Business Strategy' },
  },
  fr: {
    description:'Connaissances, technologie et stratégie pour les entreprises qui veulent prendre les devants.',
    featured:'À la une', recent:'Articles récents', all:'Toutes les catégories', search:'Rechercher des articles', filter:'Filtrer', clear:'Effacer les filtres',
    empty:'Aucun article ne correspond à ces critères.', previous:'Précédent', next:'Suivant', page:'Page', reading:'min de lecture', sources:'Sources consultées',
    articles:'Poursuivre la lecture', services:'Services associés', back:'Tous les articles', notFound:'Article introuvable',
    author:'Équipe éditoriale VELKS Group', project:'Configurer mon projet', quote:'Demander un devis pour les tenues',
    categories:{ web:'Sites web et Commerce numérique', marketing:'Marketing et Visibilité', ai:'IA et Automatisation', software:'Logiciels et Gestion', brand:'Identité et Équipement', strategy:'Stratégie d’entreprise' },
  },
  es: {
    description:'Conocimiento, tecnología y estrategia para empresas que quieren liderar.',
    featured:'Destacado', recent:'Artículos recientes', all:'Todas las categorías', search:'Buscar artículos', filter:'Filtrar', clear:'Borrar filtros',
    empty:'No hay artículos que coincidan con estos criterios.', previous:'Anterior', next:'Siguiente', page:'Página', reading:'min de lectura', sources:'Fuentes consultadas',
    articles:'Sigue leyendo', services:'Servicios relacionados', back:'Todos los artículos', notFound:'Artículo no encontrado',
    author:'Equipo editorial VELKS Group', project:'Configurar mi proyecto', quote:'Pedir presupuesto de ropa de trabajo',
    categories:{ web:'Sitios Web y Comercio Digital', marketing:'Marketing y Visibilidad', ai:'IA y Automatización', software:'Software y Gestión', brand:'Identidad y Equipamiento', strategy:'Estrategia Empresarial' },
  },
} as const;

export const editorialProjectOptions = ['web','apparel','profile','receptionist','nfc','management','signage','stationery'] as const;
export type EditorialProjectOption = typeof editorialProjectOptions[number];

export const newEditorialCTA = {
  'pt-PT': { stationery:'Pedir orçamento para cartões e papelaria', receptionist:'Descobrir a Rececionista IA para a sua empresa', nfc:'Pedir orçamento para placas NFC personalizadas', signage:'Pedir orçamento para lonas, montras e sinalética', management:'Avaliar um projeto de automação' },
  en: { stationery:'Request a quote for cards and stationery', receptionist:'Explore an AI receptionist for your business', nfc:'Request a quote for custom NFC signs', signage:'Request a quote for banners, window graphics and signage', management:'Discuss an automation project' },
  fr: { stationery:'Demander un devis pour des cartes et de la papeterie', receptionist:'Découvrir le réceptionniste IA pour votre entreprise', nfc:'Demander un devis pour des plaques NFC personnalisées', signage:'Demander un devis pour bâches, vitrines et signalétique', management:'Étudier un projet d’automatisation' },
  es: { stationery:'Pedir presupuesto de tarjetas y papelería', receptionist:'Descubrir el recepcionista IA para tu empresa', nfc:'Pedir presupuesto para placas NFC personalizadas', signage:'Pedir presupuesto para lonas, escaparates y rótulos', management:'Valorar un proyecto de automatización' },
} as const;
