import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { getProductShowroom, type FeaturedProduct, type Product, type ProductId, type ProductImage } from './productContent';
import type { Locale } from './messages';
import type { OpenProject } from './projectBrief';
import { productInterest, studioHref, supplyMode } from './studioModel';
import './productShowroom.css';

type ProductPanel =
  | { mode: 'catalogue' }
  | { mode: 'detail'; productId: ProductId; fromCatalogue?: boolean };

// The opening is 94% of the responsive stage at 4:5, less the border and inset.
const spotlightSizes = '(max-width: 639px) clamp(156.96px, calc(29.328svh - 16px), 243.44px), clamp(217.12px, calc(34.592svh - 16px), 320.896px)';

function ProductPhoto({ image, alt = '', sizes = '250px' }: { image: ProductImage; alt?: string; sizes?: string }) {
  const { src, mobile, width, height } = image;
  return (
    <picture className="product-photo">
      <img src={src} width={width} height={height} alt={alt}
        srcSet={mobile ? `${mobile.src} ${mobile.width}w, ${src} ${width}w` : undefined}
        sizes={mobile ? sizes : undefined}
        decoding="async" loading="lazy" />
    </picture>
  );
}

export function ProductShowroom({ locale, openProject, release = false }: { locale: Locale; openProject: OpenProject; release?: boolean }) {
  const { copy, featured, categories, products } = getProductShowroom(locale);
  const track = useRef<HTMLDivElement>(null);
  const reel = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useRef<HTMLHeadingElement>(null);
  const [active, setActive] = useState(0);
  const [panel, setPanel] = useState<ProductPanel | null>(null);
  const count = featured.length;
  const product = featured[active];

  useLayoutEffect(() => {
    const route = track.current;
    const stage = reel.current;
    const cards = Array.from<HTMLElement>(scene.current?.querySelectorAll<HTMLElement>('.product-frame') ?? []);
    if (!route || !stage || cards.length !== count) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce), (max-width: 899px) and (max-height: 510px)');
    let frame = 0;
    let start = 0;
    let distance = 0;
    let previous = -1;
    let index = -1;

    const paint = () => {
      frame = 0;
      const offset = scrollY - start;
      const progress = distance > 0 ? Math.min(1, Math.max(0, offset / distance)) * (count - 1) : 0;
      route.toggleAttribute('data-pinned', distance > 0 && offset >= 0 && offset < distance);
      if (progress === previous) return;
      previous = progress;

      const next = Math.round(progress);
      if (next !== index) {
        index = next;
        setActive(next);
      }

      cards.forEach((card, position) => {
        // Wrap the visual neighbours; the actual scroll sequence has a start and an end.
        const relative = (position - progress + count * 1.5) % count - count / 2;
        const depth = Math.min(Math.abs(relative), 2);
        card.style.setProperty('--product-offset', String(relative));
        card.style.setProperty('--product-depth', String(depth));
        card.style.setProperty('--product-presence', String(Math.max(0, 1 - depth * .5)));
        card.style.zIndex = String(20 - Math.round(depth * 5));
      });
    };

    const measure = () => {
      const style = getComputedStyle(stage);
      const inset = Number.parseFloat(style.top) || 0;
      start = scrollY + route.getBoundingClientRect().top - inset;
      distance = style.position === 'sticky' ? Math.max(0, route.offsetHeight - stage.offsetHeight) : 0;
      cancelAnimationFrame(frame);
      paint();
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(route);
    observer.observe(stage);
    const main = route.closest('main');
    if (main) observer.observe(main);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    reduced.addEventListener('change', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      reduced.removeEventListener('change', measure);
      route.removeAttribute('data-pinned');
    };
  }, [count, locale]);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    if (panel) {
      if (!modal.open) modal.showModal();
      modal.scrollTop = 0;
      dialogTitle.current?.focus({ preventScroll: true });
    } else if (modal.open) {
      modal.close();
    }
  }, [panel]);

  function describe(item: FeaturedProduct) {
    return (
      <div className="product-description">
        <span>{item.tag}</span>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    );
  }

  function requestProject(item: Product, source?: HTMLElement) {
    const trigger = source ?? track.current?.querySelector<HTMLElement>('.product-summary .product-primary');
    dialog.current?.close();
    setPanel(null);
    openProject([productInterest(item)], trigger, { productId: item.id, notes: '' });
  }

  function primaryAction(item: Product, allowStudio = false) {
    if (!release && allowStudio && supplyMode(item) === 'POD_CANDIDATE') {
      return <a className="product-primary" href={studioHref(locale, item.slug)}>{copy.personalize}</a>;
    }
    return <button className="product-primary" type="button" aria-haspopup="dialog" aria-controls="project-configurator"
      onClick={event => requestProject(item, panel ? undefined : event.currentTarget)}>{copy.quote}</button>;
  }

  function actions(item: FeaturedProduct) {
    return <div className="product-actions">{primaryAction(item)}</div>;
  }

  function catalogueButton() {
    return (
      <button type="button" className="product-catalogue" aria-haspopup="dialog"
        onClick={() => setPanel({ mode: 'catalogue' })}>{copy.catalogue}<ArrowUpRight size={16} aria-hidden="true" /></button>
    );
  }

  function catalogueProduct(item: Product, label = item.title) {
    return (
      <button type="button" data-product-id={item.id} data-product-slug={item.slug}
        onClick={() => setPanel({ mode: 'detail', productId: item.id, fromCatalogue: true })}>
        <span>{label}</span><ArrowUpRight size={15} aria-hidden="true" />
      </button>
    );
  }

  const detail = panel?.mode === 'detail' ? products.find(item => item.id === panel.productId) : null;

  return (
    <section className="lab-content product-showroom" id="produtos" aria-labelledby="products-title">
      <a className="product-skip" href="#portfolio">{copy.skip}</a>
      <div className="product-track" ref={track} style={{ '--product-steps': count - 1 } as CSSProperties}>
        <div className="product-reel" ref={reel}>
          <h2 id="products-title">{copy.title}</h2>
          <p className="product-intro">{copy.intro}</p>
          <div className="product-stage" ref={scene} aria-hidden="true">
            {featured.map(item => (
              <div className="product-frame" key={item.id} data-product={item.id}>
                <ProductPhoto image={item.image} sizes={spotlightSizes} />
              </div>
            ))}
          </div>
          <article className="product-summary" data-product={product.id}>
            <div aria-live="polite" aria-atomic="true">{describe(product)}</div>
            {actions(product)}
          </article>
          <div className="product-static">
            {featured.map(item => (
              <article key={item.id}>
                <div className="product-static-photo">
                  <ProductPhoto image={item.image} alt={item.title} sizes="165px" />
                </div>
                {describe(item)}
                {actions(item)}
              </article>
            ))}
          </div>
          {catalogueButton()}
        </div>
      </div>

      <dialog ref={dialog} className="product-dialog" aria-labelledby="product-dialog-title" onCancel={() => setPanel(null)}>
        {panel && (
          <div className="product-dialog-content">
            <button type="button" className="product-close" aria-label={copy.close}
              onClick={() => setPanel(null)}><X size={20} aria-hidden="true" /></button>
            <h3 id="product-dialog-title" ref={dialogTitle} tabIndex={-1}>{detail?.title ?? copy.catalogue}</h3>
            {panel.mode === 'catalogue' ? (
              <>
                <div className="product-categories">
                  {categories.map(category => (
                    <section className="product-category" key={category.id} aria-labelledby={'product-category-' + category.id}>
                      <h4 id={'product-category-' + category.id}>{category.name}</h4>
                      <ul>
                        {category.families.map(({ title, products }) => (
                          <li className="product-family" key={title}>
                            {products.length === 1 ? catalogueProduct(products[0], title) : (
                              <>
                                <h5>{title}</h5>
                                <ul>{products.map(item => <li key={item.id}>{catalogueProduct(item)}</li>)}</ul>
                              </>
                            )}
                          </li>
                        ))}
                        {category.extras.length > 0 && (
                          <li className="product-family">
                            <h5>{copy.extras}</h5>
                            <ul>{category.extras.map(item => <li key={item.id}>{catalogueProduct(item)}</li>)}</ul>
                          </li>
                        )}
                      </ul>
                    </section>
                  ))}
                </div>
              </>
            ) : detail && (
              <>
                {detail.image && <div className="product-detail-art"><ProductPhoto image={detail.image} alt={detail.title} /></div>}
                <p>{detail.description}</p>
                <dl className="product-spec">
                  <dt>{copy.customization}</dt>
                  <dd>{detail.highlights[0]}</dd>
                  <dt>{copy.order}</dt>
                  <dd>{detail.highlights[1]}</dd>
                </dl>
                <div className="product-actions">
                  {primaryAction(detail, true)}
                  {'fromCatalogue' in panel && panel.fromCatalogue && <button type="button" className="product-secondary"
                    onClick={() => setPanel({ mode: 'catalogue' })}>{copy.back}</button>}
                </div>
              </>
            )}
          </div>
        )}
      </dialog>
    </section>
  );
}
