import { useEffect, useState } from 'react';
import { MissingMedia, StatusBadge } from '../components/Course';
import { Icon } from '../components/Icon';
import { course } from '../data/course';
import type { Section } from '../data/types';
import { sectionProgress } from '../lib/progress';
import { href, usePageFocus } from '../lib/router';
import { getExercise, markVisited, useDemoState } from '../lib/store';

export function SectionPage({ section, passage }: { section: Section; passage: string | null }) {
  usePageFocus(`section-${section.id}`);
  const state = useDemoState();
  // Sommaire déplié sur ordinateur, replié sur mobile
  const [tocOpen, setTocOpen] = useState(() => window.matchMedia('(min-width: 960px)').matches);

  useEffect(() => {
    markVisited(section.id, null);
  }, [section.id]);

  useEffect(() => {
    if (!passage) return;
    document.getElementById(`passage-${passage}`)?.scrollIntoView({ block: 'center' });
  }, [passage]);

  const firstOpen = section.exercises.findIndex((e) => !getExercise(state, e.id).compared);
  const startIndex = firstOpen === -1 ? 1 : firstOpen + 1;
  const p = sectionProgress(state, section);
  const next = course.sections.find((s) => s.number === section.number + 1);

  return (
    <div className="page section-layout">
      <div className="section-main">
        <a className="back-link" href={href.course()}>
          <Icon name="arrowLeft" size={18} />
          Accueil du cours
        </a>

        <header className="section-head">
          <p className="eyebrow">
            Section {section.number} sur {course.sections.length} · {section.duration} min
          </p>
          <h1 tabIndex={-1}>{section.title}</h1>
          <p className="lead">{section.objective}</p>
        </header>

        {section.video.available ? (
          <video className="video" controls preload="metadata" src={section.video.src} />
        ) : (
          <MissingMedia kind="video" />
        )}

        <section aria-labelledby="passages-title" className="passages">
          <h2 id="passages-title" className="h-sm">
            Passages de la vidéo
          </h2>
          <ol className="passages__list">
            {section.passages.map((ps) => (
              <li
                key={ps.id}
                id={`passage-${ps.id}`}
                className="passages__item"
                data-current={ps.id === passage}
                aria-current={ps.id === passage ? 'location' : undefined}
              >
                <span className="passages__time tabular">
                  {ps.start}–{ps.end}
                </span>
                <span>{ps.title}</span>
                {ps.id === passage && <span className="badge badge--progress">Passage de l’exercice</span>}
              </li>
            ))}
          </ol>
        </section>

        <section className="resource" aria-labelledby="pdf-title">
          <Icon name="file" size={28} />
          <div className="resource__body">
            <h2 id="pdf-title" className="h-xs">
              {section.pdf.label}
            </h2>
            <p className="small muted">PDF à garder ouvert pendant les exercices.</p>
          </div>
          {section.pdf.available ? (
            <a className="btn btn--secondary btn--sm" href={section.pdf.href} target="_blank" rel="noreferrer">
              Ouvrir le PDF
            </a>
          ) : (
            <MissingMedia kind="pdf" />
          )}
        </section>

        <div className="section-cta">
          <div>
            <p className="section-cta__title">
              {section.exercises.length} exercices · {p.compared} comparés au corrigé
            </p>
            <p className="small muted">Une question à la fois. Vous pouvez revenir à la vidéo à tout moment.</p>
          </div>
          <a className="btn btn--primary" href={href.exercise(section.id, startIndex)}>
            {p.compared === 0 ? 'Commencer les exercices' : p.status === 'done' ? 'Revoir les exercices' : 'Continuer les exercices'}
            <Icon name="arrowRight" />
          </a>
        </div>

        {next && (
          <p className="small">
            Section suivante : <a href={href.section(next.id)}>{next.title}</a>
          </p>
        )}
      </div>

      <aside className="section-aside" aria-label="Sommaire du cours">
        <details className="toc-mini" open={tocOpen} onToggle={(e) => setTocOpen(e.currentTarget.open)}>
          <summary>
            <span>Sommaire du cours</span>
            <Icon name="chevronDown" className="toc-mini__chev" />
          </summary>
          <ol>
            {course.sections.map((s) => (
              <li key={s.id}>
                <a href={href.section(s.id)} aria-current={s.id === section.id ? 'page' : undefined}>
                  <span className="toc-mini__num">{s.number}</span>
                  <span className="toc-mini__body">
                    <span>{s.title}</span>
                    <StatusBadge status={sectionProgress(state, s).status} />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </details>
      </aside>
    </div>
  );
}
