import { useEffect, useSyncExternalStore } from 'react';

/*
 * Routeur minimal par ancre (#/…) : fonctionne sans configuration serveur.
 *   #/                                 accueil public
 *   #/cours                            accueil du cours
 *   #/cours/s1?passage=s1p2            section (passage mis en évidence)
 *   #/cours/s1/exercice/3              exercice (numéro à partir de 1)
 *   #/professeur                       relecture professeur
 */
export type Route =
  | { name: 'home' }
  | { name: 'course' }
  | { name: 'section'; sectionId: string; passage: string | null }
  | { name: 'exercise'; sectionId: string; index: number }
  | { name: 'teacher' }
  | { name: 'not-found' };

function parse(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query);
  if (parts.length === 0) return { name: 'home' };
  if (parts[0] === 'professeur' && parts.length === 1) return { name: 'teacher' };
  if (parts[0] === 'cours') {
    if (parts.length === 1) return { name: 'course' };
    if (parts.length === 2) return { name: 'section', sectionId: parts[1], passage: params.get('passage') };
    if (parts.length === 4 && parts[2] === 'exercice') {
      const index = Number(parts[3]);
      if (Number.isInteger(index) && index >= 1) return { name: 'exercise', sectionId: parts[1], index };
    }
  }
  return { name: 'not-found' };
}

export function useRoute(): Route {
  const hash = useSyncExternalStore(
    (l) => {
      window.addEventListener('hashchange', l);
      return () => window.removeEventListener('hashchange', l);
    },
    () => window.location.hash,
  );
  return parse(hash);
}

export const href = {
  home: () => '#/',
  course: () => '#/cours',
  section: (id: string, passage?: string) => `#/cours/${id}${passage ? `?passage=${passage}` : ''}`,
  exercise: (id: string, index: number) => `#/cours/${id}/exercice/${index}`,
  teacher: () => '#/professeur',
};

let firstScreen = true;

/** À chaque changement d'écran : retour en haut et focus sur le titre principal. */
export function usePageFocus(key: string) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
    // Au premier chargement, on laisse le lien d'évitement en premier arrêt clavier.
    if (firstScreen) {
      firstScreen = false;
      return;
    }
    const h1 = document.querySelector<HTMLElement>('main h1');
    h1?.focus({ preventScroll: true });
  }, [key]);
}
