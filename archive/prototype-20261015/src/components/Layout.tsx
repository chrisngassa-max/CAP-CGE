import { useEffect, useState, type ReactNode } from 'react';
import { href, type Route } from '../lib/router';
import { resetDemo } from '../lib/store';
import { Icon } from './Icon';

export function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="#174C3C" />
      <path d="M9 9h6a3 3 0 0 1 3 3v11a2.4 2.4 0 0 0-2.4-2.4H9z" fill="none" stroke="#F7F5EF" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M18 12a3 3 0 0 1 3-3h2v11.6h-4.6A2.4 2.4 0 0 0 18 23" fill="none" stroke="#F7F5EF" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M20.5 9v6l1.3-1 1.2 1V9" fill="#C98A3A" />
    </svg>
  );
}

function area(route: Route) {
  if (route.name === 'teacher') return 'teacher';
  if (route.name === 'home' || route.name === 'not-found') return 'home';
  return 'student';
}

export function Header({ route }: { route: Route }) {
  const [open, setOpen] = useState(false);
  const current = area(route);

  useEffect(() => setOpen(false), [route]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <div className="demo-banner" role="note">
        <div className="page">
          <Icon name="info" size={16} />
          <span>
            <strong>Prototype de démonstration</strong> — contenus fictifs, dictée simulée, aucune donnée transmise.
          </span>
        </div>
      </div>
      <header className="site-header">
        <div className="page">
          <a className="brand" href={href.home()}>
            <BrandMark />
            <span>
              <span className="brand-name">CAP CGE</span>
              <span className="brand-sub">Culture générale et expression</span>
            </span>
          </a>
          <button
            type="button"
            className="btn btn--ghost btn--sm menu-btn"
            aria-expanded={open}
            aria-controls="nav-principale"
            onClick={() => setOpen((o) => !o)}
          >
            <Icon name={open ? 'x' : 'menu'} />
            Menu
          </button>
          <nav id="nav-principale" className="nav" aria-label="Navigation principale" data-open={open}>
            <a className="nav-link" href={href.home()} aria-current={current === 'home' ? 'page' : undefined}>
              Accueil
            </a>
            <a className="nav-link" href={href.course()} aria-current={current === 'student' ? 'page' : undefined}>
              <Icon name="book" size={18} />
              Mon espace
            </a>
            <span className="nav-sep" aria-hidden="true" />
            <a className="nav-link" href={href.teacher()} aria-current={current === 'teacher' ? 'page' : undefined}>
              <Icon name="clipboard" size={18} />
              Relecture professeur
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}

export function Footer() {
  const [confirming, setConfirming] = useState(false);
  return (
    <footer className="site-footer">
      <div className="page">
        <p>
          CAP CGE · prototype local. Les réponses restent dans ce navigateur uniquement.
        </p>
        {confirming ? (
          <div className="cluster" role="group" aria-label="Confirmer la réinitialisation">
            <span>Effacer toutes les réponses et décisions de la démonstration ?</span>
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={() => {
                resetDemo();
                setConfirming(false);
                window.location.hash = href.home();
              }}
            >
              Oui, tout effacer
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirming(false)}>
              Annuler
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setConfirming(true)}>
            <Icon name="rotate" size={18} />
            Réinitialiser la démonstration
          </button>
        )}
      </div>
    </footer>
  );
}

export function Notice({
  tone = 'info',
  icon,
  children,
}: {
  tone?: 'info' | 'sim' | 'error';
  icon?: Parameters<typeof Icon>[0]['name'];
  children: ReactNode;
}) {
  const fallback = tone === 'error' ? 'alert' : 'info';
  return (
    <div className={`notice notice--${tone}`}>
      <Icon name={icon ?? fallback} />
      <div>{children}</div>
    </div>
  );
}
