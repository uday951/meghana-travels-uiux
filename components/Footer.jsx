/* Footer: white with a navy top rule. Server component; only the motion switch and year are client. */
import MotionToggle from './ui/MotionToggle';
import Year from './ui/Year';
import { CONTACT, QUICK_ROUTES } from '@/lib/config';

const SITE = 'https://www.meghanabus.in';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__grid">
        <div className="site-footer__brand">
          <img src="/assets/img/logo-full.png" width="627" height="640" alt="Meghana Travels Pvt. Ltd. — Your safety our concern" className="site-footer__logo" loading="lazy" />
          <address>{CONTACT.address[0]}<br />{CONTACT.address[1]}</address>
          <p><a className="tnum" href={`tel:${CONTACT.tel}`}>{CONTACT.phone}</a> · <a className="tnum" href={`tel:${CONTACT.tel2}`}>{CONTACT.phone2}</a></p>
          <p><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
        </div>
        <nav aria-labelledby="f-company"><h2 className="label" id="f-company">Company</h2>
          <ul>
            <li><a href={`${SITE}/about-us.html`}>About us</a></li>
            <li><a href={`${SITE}/gallery.html`}>Gallery</a></li>
            <li><a href={`${SITE}/offers.html`}>Offers</a></li>
            <li><a href={`${SITE}/testimonials.html`}>Testimonials</a></li>
            <li><a href="http://mtpl.meghanabus.in">Agent login</a></li>
          </ul>
        </nav>
        <nav aria-labelledby="f-routes"><h2 className="label" id="f-routes">Popular routes</h2>
          <ul>
            {QUICK_ROUTES.slice(0, 5).map(([f, t]) => (
              <li key={f + t}><a href="#booking" data-route={`${f}|${t}`}>{f} → {t}</a></li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-support"><h2 className="label" id="footer-support">Support</h2>
          <ul>
            <li><a href="#booking" data-open-tab="manage">Manage booking</a></li>
            <li><a href={`${SITE}/manage-bookings.html`}>Cancellation</a></li>
            <li><a href={`${SITE}/refund-status.html`}>Refunds</a></li>
            <li><a href={`${SITE}/faqs.html`}>FAQs</a></li>
            <li><a href={`${SITE}/contact.html`}>Contact</a></li>
          </ul>
        </nav>
        <nav aria-labelledby="f-legal"><h2 className="label" id="f-legal">Legal</h2>
          <ul>
            <li><a href={`${SITE}/terms-and-conditions.html`}>Terms &amp; conditions</a></li>
            <li><a href={`${SITE}/privacy-policy.html`}>Privacy policy</a></li>
          </ul>
          <MotionToggle className="site-footer__motion" />
        </nav>
      </div>
      <div className="container site-footer__base">
        <ul className="badges" aria-label="Payments and security">
          {['UPI', 'Visa', 'Mastercard', 'RuPay', 'Secure SSL checkout'].map((b) => <li key={b} className="badge">{b}</li>)}
        </ul>
        <ul className="socials" aria-label="Social media">
          {['Instagram', 'Facebook', 'YouTube'].map((s) => (
            <li key={s}><a href="#" className="ph" data-placeholder-link title="Placeholder: social profile not published">{s}</a></li>
          ))}
        </ul>
        <p className="copyright">© <Year /> Meghana Travels Pvt. Ltd. All rights reserved.</p>
      </div>
    </footer>
  );
}
