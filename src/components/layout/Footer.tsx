import { Link } from 'react-router-dom';
import { Facebook, Youtube, Instagram, Linkedin, Mail, Phone, MapPin } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';

export function Footer() {
  return (
    <footer className="mt-16 bg-primary-500 text-white">
      <div className="section py-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo theme="dark" />
            <p className="mt-4 text-sm text-primary-100 leading-relaxed">
              La marketplace des services professionnels. Les compétences trouvent leur marché.
            </p>
            <div className="mt-4 flex gap-2">
              {[Facebook, Youtube, Instagram, Linkedin].map((Icon, i) => (
                <a key={i} href="#" className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 hover:bg-primary-700 transition-colors" aria-label="Réseau social">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <FooterCol title="MOSALA" links={[
            { to: '/comment-ca-marche', label: 'Comment ça marche' },
            { to: '/devenir-prestataire', label: 'Devenir prestataire' },
            { to: '/a-propos', label: 'À propos' },
            { to: '/contact', label: 'Contact' },
          ]} />

          <FooterCol title="Légal" links={[
            { to: '/cgu', label: "Conditions générales d'utilisation" },
            { to: '/confidentialite', label: 'Politique de confidentialité' },
            { to: '/mentions-legales', label: 'Mentions légales' },
          ]} />

          <div>
            <h4 className="font-display text-sm font-semibold text-white">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-primary-100">
              <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> contact@mosala.cd</li>
              <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +243 890 000 000</li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> Kinshasa · Matadi · Lubumbashi · Kolwezi, RDC</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-primary-600 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-primary-200">
          <p>© {new Date().getFullYear()} Kongonect — Tous droits réservés.</p>
          <p>Conçu pour toute la RDC.</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h4 className="font-display text-sm font-semibold text-white">{title}</h4>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-primary-100 hover:text-white transition-colors">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
