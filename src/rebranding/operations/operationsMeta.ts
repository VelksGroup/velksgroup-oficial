import type { Locale } from '../international';

export const operationIds = ['receptionist', 'stock', 'management', 'visualizer', 'custom', 'menus'] as const;
export type OperationId = typeof operationIds[number];
export const isOperation = (id: string | undefined): id is OperationId => operationIds.some(service=>service===id);

const descriptions: Record<Locale, Record<OperationId, string>> = {
  'pt-PT': {
    receptionist:'Avalie um fluxo de atendimento telefónico com IA para recolher pedidos e encaminhá-los à equipa segundo os critérios da sua empresa.',
    stock:'Organize artigos, quantidades e movimentos com App Estoque AI. A demonstração apresenta entradas e saídas em dados de exemplo.',
    management:'Defina uma aplicação para reunir tarefas, pedidos e informação operacional com fluxos e permissões adaptados à equipa.',
    visualizer:'Compare visualizações conceptuais de materiais e acabamentos numa demonstração com imagens pré-geradas de remodelação.',
    custom:'Desenvolvimento de aplicações à medida. Defina o processo, a experiência, os entregáveis e as condições de suporte com a VELKS Group.',
    menus:'Apresente a ementa num menu digital para telemóvel, com categorias, fotografias e opções 3D definidas conforme o projeto.',
  },
  en: {
    receptionist:'Explore an AI phone reception workflow that captures enquiries and routes them to your team according to your business rules.',
    stock:'Organise products, quantities and movements with App Estoque AI. The demo shows stock coming in and going out using sample data.',
    management:'Scope an app that brings together tasks, requests and operational information with workflows and permissions designed around your team.',
    visualizer:'Compare concept visuals for materials and finishes using pre-generated renovation images in this interactive example.',
    custom:'Commission a bespoke business app. Scope the process, interface, deliverables and support with VELKS Group.',
    menus:'Present your food and drinks in a mobile digital menu with categories, photos and 3D elements agreed during scoping.',
  },
  fr: {
    receptionist:'Étudiez un accueil téléphonique par IA qui recueille les demandes et les transmet à votre équipe selon vos règles.',
    stock:'Organisez vos articles, quantités et mouvements avec App Estoque AI. L’exemple montre des entrées et sorties de stock.',
    management:'Définissez une application qui réunit tâches, demandes et informations opérationnelles, avec des flux et droits adaptés à votre équipe.',
    visualizer:'Comparez des rendus d’ambiance, de matériaux et de finitions à partir d’images de rénovation pré-générées.',
    custom:'Créez une application sur mesure. Définissez vos processus, votre interface, les livrables et le support avec VELKS Group.',
    menus:'Présentez votre carte sur mobile avec des catégories, des photos et des éléments 3D définis selon le projet.',
  },
  es: {
    receptionist:'Explora un sistema de recepción telefónica con IA que recoge solicitudes y las deriva a tu equipo según las reglas del negocio.',
    stock:'Organiza artículos, cantidades y movimientos con App Estoque AI. La demostración muestra entradas y salidas con datos de ejemplo.',
    management:'Define una aplicación que reúna tareas, solicitudes e información operativa con flujos y permisos adaptados a tu equipo.',
    visualizer:'Compara visualizaciones conceptuales de materiales y acabados con imágenes de reforma generadas previamente.',
    custom:'Desarrolla una aplicación a medida. Define el proceso, la interfaz, los entregables y las condiciones de soporte con VELKS Group.',
    menus:'Presenta tu carta en un menú digital para móviles, con categorías, fotografías y opciones 3D según el proyecto.',
  },
};

export const operationsDescription = (locale: Locale, service: OperationId) => descriptions[locale][service];
