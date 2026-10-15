import { Footer, Header } from './components/Layout';
import { findSection } from './data/course';
import { CourseHome } from './pages/CourseHome';
import { ExercisePage } from './pages/ExercisePage';
import { Home } from './pages/Home';
import { SectionPage } from './pages/SectionPage';
import { TeacherReview } from './pages/TeacherReview';
import { href, useRoute, type Route } from './lib/router';

function Screen({ route }: { route: Route }) {
  switch (route.name) {
    case 'home':
      return <Home />;
    case 'course':
      return <CourseHome />;
    case 'section': {
      const section = findSection(route.sectionId);
      return section ? <SectionPage key={section.id} section={section} passage={route.passage} /> : <NotFound />;
    }
    case 'exercise': {
      const section = findSection(route.sectionId);
      if (!section || route.index > section.exercises.length) return <NotFound />;
      return <ExercisePage key={`${section.id}-${route.index}`} section={section} index={route.index} />;
    }
    case 'teacher':
      return <TeacherReview />;
    default:
      return <NotFound />;
  }
}

function NotFound() {
  return (
    <div className="page read stack" style={{ paddingTop: 'var(--s-8)' }}>
      <h1 tabIndex={-1}>Page introuvable</h1>
      <p className="lead">Cette adresse ne correspond à aucun écran de la démonstration.</p>
      <a className="btn btn--primary" href={href.course()}>
        Aller à mon espace
      </a>
    </div>
  );
}

export function App() {
  const route = useRoute();
  return (
    <>
      <a className="skip-link" href="#contenu" onClick={(e) => {
        e.preventDefault();
        document.querySelector<HTMLElement>('main h1')?.focus();
      }}>
        Aller au contenu
      </a>
      <Header route={route} />
      <main id="contenu" data-screen={route.name}>
        <Screen route={route} />
      </main>
      <Footer />
    </>
  );
}
