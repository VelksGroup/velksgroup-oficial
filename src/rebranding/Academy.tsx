import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { academyCampaign, academyCopy, academyLaunchDate } from './academyContent';
import type { Locale } from './messages';
import { localizedPath } from './routes';
import { whatsappUrl } from './international';
import { WhatsAppMark } from './WhatsAppMark';
import './academy.css';

export function Academy({ locale }: { locale: Locale }) {
  const copy = academyCopy[locale];
  const [demonstrated, setDemonstrated] = useState(false);
  const phone = __VELKS_ACADEMY_WHATSAPP_PHONE__;
  const contact = whatsappUrl(phone, copy.message);

  return (
    <section id="academy" className="lab-content lab-academy" aria-labelledby="academy-title">
      <div className="academy-copy">
        <p className="academy-brand">VELKS Academy</p>
        <h2 id="academy-title">{copy.title}</h2>
        <p className="academy-schedule">
          {copy.schedule}: <time dateTime={academyCampaign.expectedLaunchDate}>{academyLaunchDate(locale)}</time>
        </p>
        <p className="academy-intro">{copy.intro}</p>
        <p className="academy-incentive">{copy.seasonal}</p>
      </div>

      <div className="academy-form" role="group" aria-labelledby="academy-offer-title">
        <h3 id="academy-offer-title">{copy.panel}</h3>
        <p className="academy-offer">{copy.invitation}</p>
        {contact ? (
          <>
            <p className="academy-note" id="academy-channel-notice">{copy.channelNotice}</p>
            <a className="academy-submit" href={contact} target="_blank" rel="noopener noreferrer" aria-describedby="academy-channel-notice">
              <WhatsAppMark size={20} />{copy.submit}<ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </>
        ) : (
          <>
            <button className="academy-submit" type="button" onClick={() => setDemonstrated(true)}>
              {copy.submit}<ArrowUpRight size={17} aria-hidden="true" />
            </button>
            <p className="academy-feedback" role="status">{demonstrated ? copy.demo : ''}</p>
          </>
        )}
        <a className="academy-privacy-link" href={localizedPath('academyPrivacy', locale)!}>{copy.privacy}<ArrowUpRight size={14} aria-hidden="true" /></a>
      </div>
    </section>
  );
}
