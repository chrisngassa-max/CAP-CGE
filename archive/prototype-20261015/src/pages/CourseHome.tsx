import { StatusBadge } from '../components/Course';
import { Icon } from '../components/Icon';
import { Notice } from '../components/Layout';
import { course, findSection } from '../data/course';
import { courseProgress, formatDuration, sectionProgress } from '../lib/progress';
import { href, usePageFocus } from '../lib/router';
import { useDemoState } from '../lib/store';

export function CourseHome() {
  usePageFocus('course');
  const state = useDemoState();
  const progress = courseProgress(state);
  const totalMin = course.sections.reduce((n, s) => n + s.duration, 0);

  const lastSection = state.last ? findSection(state.last.sectionId) : undefined;
  const resume = lastSection
    ? state.last!.exerciseIndex
      ? {
          link: href.exercise(lastSection.id, state.last!.exerciseIndex),
          where: `Section ${lastSection.number} · Exercice ${state.last!.exerciseIndex} sur ${lastSection.exercises.length}`,
          title: lastSection.title,
          cta: 'Reprendre mon cours',
        }
      : {
          link: href.section(lastSection.id),
          where: `Section ${lastSection.number} · Vidéo`,
          title: lastSection.title,
          cta: 'Reprendre mon cours',
        }
    : {
        link: href.section(course.sections[0].id),
        where: 'Section 1 · Vidéo',
        title: course.sections[0].title,
        cta: 'Commencer le cours',
      };

  const pct = progress.total ? Math.round((progress.compared / progress.total) * 100) : 0;

  return (
    <div className="page course">
      <header className="course__head">
        <p className="eyebrow">{course.subject} · Cours de démonstration</p>
        <h1 tabIndex={-1}>{course.title}</h1>
        <p className="lead">{course.objective}</p>
        <ul className="meta" aria-label="Informations sur le cours">
          <li>
            <Icon name="clock" size={18} /> Environ {formatDuration(totalMin)} de vidéo
          </li>
          <li>
            <Icon name="list" size={18} /> {course.sections.length} sections
          </li>
          <li>
            <Icon name="clipboard" size={18} /> {progress.total} exercices
          </li>
        </ul>
      </header>

      <div className="course__grid">
        <section className="resume" aria-labelledby="resume-title">
          <p className="resume__label" id="resume-title">
            {state.last ? 'Là où vous vous êtes arrêté' : 'Pour commencer'}
          </p>
          <p className="resume__where">{resume.where}</p>
          <h2 className="resume__title">{resume.title}</h2>
          <a className="btn btn--light" href={resume.link}>
            {resume.cta}
            <Icon name="arrowRight" />
          </a>
        </section>

        <section className="panel progress-card" aria-labelledby="progress-title">
          <h2 id="progress-title" className="h-sm">
            Mon travail
          </h2>
          <p className="progress-card__num">
            <span className="tabular">{progress.compared}</span>
            <span className="muted"> / {progress.total} réponses comparées au corrigé</span>
          </p>
          <div
            className="meter"
            role="progressbar"
            aria-label="Réponses comparées au corrigé"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.compared}
            aria-valuetext={`${progress.compared} sur ${progress.total}`}
          >
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="small muted">
            Ce repère indique le travail effectué. Il ne mesure pas une maîtrise certifiée.
          </p>
        </section>
      </div>

      <section className="toc-block" aria-labelledby="toc-title">
        <h2 id="toc-title">Sommaire</h2>
        <ol className="toc-list">
          {course.sections.map((s) => {
            const p = sectionProgress(state, s);
            return (
              <li key={s.id}>
                <a className="toc-row" href={href.section(s.id)}>
                  <span className="toc-row__num" aria-hidden="true">
                    {String(s.number).padStart(2, '0')}
                  </span>
                  <span className="toc-row__body">
                    <span className="toc-row__title">
                      <span className="sr-only">Section {s.number} : </span>
                      {s.title}
                    </span>
                    <span className="toc-row__meta">
                      {s.duration} min · {p.compared}/{p.total} exercices comparés
                    </span>
                  </span>
                  <span className="toc-row__status">
                    <StatusBadge status={p.status} />
                  </span>
                  <Icon name="arrowRight" className="toc-row__arrow" />
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      <Notice tone="sim">
        <strong>Contenus fictifs.</strong> Ce cours sert uniquement à tester l’interface. Il ne reprend ni les
        vidéos, ni les découpages, ni les exercices réels du professeur.
      </Notice>
    </div>
  );
}
