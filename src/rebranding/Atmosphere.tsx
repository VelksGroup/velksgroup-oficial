import { useLayoutEffect, useRef } from 'react';
import './atmosphere.css';

export function Atmosphere() {
  const light = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = light.current;
    const main = element?.closest('main');
    const footer = main?.querySelector('#rodape');
    if (!element || !main || !footer) return;

    const measure = () => {
      const top = footer.getBoundingClientRect().top - main.getBoundingClientRect().top;
      element.style.setProperty('--atmosphere-position', top + 'px');
    };

    const layout = new ResizeObserver(measure);
    layout.observe(main);
    layout.observe(footer);
    measure();
    return () => {
      layout.disconnect();
    };
  }, []);

  return (
    <div className="lab-atmosphere" aria-hidden="true">
      <div ref={light} className="lab-atmosphere-light" data-transition="rodape" />
    </div>
  );
}
