import { renderToString } from 'react-dom/server';
import { Rebranding } from '../src/rebranding/Rebranding';
import { HomePage } from '../src/rebranding/HomePage';
import { VelksSignature } from '../src/rebranding/VelksSignature';
import { PaidPage, SocialPage, BrandPage } from '../src/rebranding/AcquisitionPages';
import { EcommercePage, Web3DPage, ProfilePage } from '../src/rebranding/ServiceFamilyPages';
import ReceptionistPage from '../src/rebranding/operations/ReceptionistPage';
import StockPage from '../src/rebranding/operations/StockPage';
import ManagementPage from '../src/rebranding/operations/ManagementPage';
import VisualizerPage from '../src/rebranding/operations/VisualizerPage';
import CustomApplicationPage from '../src/rebranding/operations/CustomApplicationPage';
import MenusPage from '../src/rebranding/operations/MenusPage';
import { WebsitesPage } from '../src/rebranding/WebsitesPage';
import { CustomStudio } from '../src/rebranding/CustomStudio';
import { AcademyPrivacy } from '../src/rebranding/AcademyPrivacy';
import { FaqPage } from '../src/rebranding/FaqPage';
import { AboutPage } from '../src/rebranding/AboutPage';
import { EditorialPage } from '../src/rebranding/EditorialPage';
import type { OpenProject } from '../src/rebranding/projectBrief';
import type { Route } from '../src/rebranding/routes';

export function renderEditorialShell(route:Route) {
  const Editorial = ({openProject}:{openProject:OpenProject})=><EditorialPage html="<!--insights-body-->" openProject={openProject}/>;
  return renderToString(<Rebranding route={route} Page={Editorial} Signature={VelksSignature}/>);
}

export function renderPage(route: Route) {
  if (route.id==='blog') return renderEditorialShell(route);
  const components = { home: HomePage, faq: FaqPage, about: AboutPage, studio: CustomStudio, academyPrivacy: AcademyPrivacy, 'service:receptionist': ReceptionistPage, 'service:stock': StockPage, 'service:management': ManagementPage, 'service:visualizer': VisualizerPage, 'service:custom': CustomApplicationPage, 'service:menus': MenusPage, 'service:web': WebsitesPage, 'service:ecommerce':EcommercePage, 'service:web3d':Web3DPage, 'service:profile':ProfilePage, 'service:paid':PaidPage, 'service:social':SocialPage, 'service:brand':BrandPage };
  const Page = components[route.id];
  if (!Page) throw new Error("Route has no page component: " + route.id);
  return renderToString(<Rebranding route={route} Page={Page} Signature={route.id === 'home' || route.id === 'faq' || route.id === 'about' || route.id.startsWith('service:') ? VelksSignature : undefined} />);
}
