import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Rebranding } from './Rebranding';
import { prerenderRouteKey, resolveRoute } from './routes';
import type { Locale } from './international';
import type { OpenProject } from './projectBrief';
import './rebranding.css';
import './commercialMotion.css';

const release = import.meta.env.MODE === 'velks-international-rc';
const route = resolveRoute(location.pathname, release);
const root = document.getElementById('lab-root');

const loadPage = (id: NonNullable<ReturnType<typeof resolveRoute>>['id']) => {
  switch (id) {
    case 'blog': return import('./EditorialPage').then(({ EditorialPage }) => {
      const html = document.getElementById('insights-content')?.innerHTML ?? '';
      return { Page:({openProject}:{openProject:OpenProject})=><EditorialPage html={html} openProject={openProject}/> };
    });
    case 'about': return import('./AboutPage').then(({ AboutPage }) => ({ Page:AboutPage }));
    case 'faq': return import('./FaqPage').then(({ FaqPage }) => ({ Page:FaqPage }));
    case 'home': return import('./HomePage').then(({ HomePage }) => ({ Page:HomePage }));
    case 'service:ecommerce': return import('./ServiceFamilyPages').then(({ EcommercePage }) => ({ Page:EcommercePage }));
    case 'service:web3d': return import('./ServiceFamilyPages').then(({ Web3DPage }) => ({ Page:Web3DPage }));
    case 'service:paid': return import('./AcquisitionPages').then(({ PaidPage }) => ({ Page:PaidPage }));
    case 'service:social': return import('./AcquisitionPages').then(({ SocialPage }) => ({ Page:SocialPage }));
    case 'service:brand': return import('./AcquisitionPages').then(({ BrandPage }) => ({ Page:BrandPage }));
    case 'service:profile': return import('./ServiceFamilyPages').then(({ ProfilePage }) => ({ Page:ProfilePage }));
    case 'service:receptionist': return import('./operations/ReceptionistPage').then(({ default:Page }) => ({ Page }));
    case 'service:stock': return import('./operations/StockPage').then(({ default:Page }) => ({ Page }));
    case 'service:management': return import('./operations/ManagementPage').then(({ default:Page }) => ({ Page }));
    case 'service:visualizer': return import('./operations/VisualizerPage').then(({ default:Page }) => ({ Page }));
    case 'service:custom': return import('./operations/CustomApplicationPage').then(({ default:Page }) => ({ Page }));
    case 'service:menus': return import('./operations/MenusPage').then(({ default:Page }) => ({ Page }));
    case 'service:web': return import('./WebsitesPage').then(({ WebsitesPage }) => ({ Page:WebsitesPage }));
    case 'studio': return import('./CustomStudio').then(({ CustomStudio }) => ({ Page:CustomStudio }));
    case 'academyPrivacy': return import('./AcademyPrivacy').then(({ AcademyPrivacy }) => ({ Page:AcademyPrivacy }));
  }
};

async function mount(root: HTMLElement, route: NonNullable<ReturnType<typeof resolveRoute>>): Promise<void> {
  const [page, signature] = await Promise.all([
    loadPage(route.id),
    route.id === 'home' || route.id === 'blog' || route.id === 'faq' || route.id === 'about' || route.id.startsWith('service:') ? import('./VelksSignature') : null,
  ]);
  // The URL can change while the page module is loading. Mount with the route active now.
  const current = resolveRoute(location.pathname, route.release);
  if (!current) return;
  if (current.id !== route.id) return mount(root, current);

  if (current.id==='blog') {
    const map = document.getElementById('insights-alternates')?.textContent;
    if (map) current.articleAlternates = JSON.parse(map) as Partial<Record<Locale,string>>;
  }
  const app = <StrictMode><Rebranding route={current} Page={page.Page} Signature={signature?.VelksSignature} /></StrictMode>;
  if (root.hasChildNodes() && root.dataset.prerenderRoute === prerenderRouteKey(current)) {
    hydrateRoot(root, app);
  } else {
    root.replaceChildren();
    createRoot(root).render(app);
  }
}

if (root && route) void mount(root, route);
