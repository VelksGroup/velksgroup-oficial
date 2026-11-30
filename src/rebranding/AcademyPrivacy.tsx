import type { Locale } from './messages';
import { localizedPath } from './routes';

import { academyPrivacy } from './academyPrivacyCopy';

export function AcademyPrivacy({ locale }: { locale: Locale }) {
  const page = academyPrivacy[locale];
  return (
    <article className="lab-content academy-privacy-page">
      <a className="academy-privacy-link" href={localizedPath('home', locale)!}>{page.back}</a>
      <h1>{page.title}</h1>
      <p>{page.intro}</p>
      {page.sections.map(([title, body]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{body}</p>
        </section>
      ))}
    </article>
  );
}
