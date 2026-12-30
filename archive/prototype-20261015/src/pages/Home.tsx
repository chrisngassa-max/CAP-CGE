import { Icon } from '../components/Icon';
import { course } from '../data/course';
import { href, usePageFocus } from '../lib/router';

const STEPS = [
  { title: 'Regarder', text: 'Un passage vidéo court, avec sa fiche méthode à portée de main.' },
  { title: 'S’entraîner', text: 'Une question à la fois : QCM, définitions, questions de compréhension.' },
  { title: 'Comparer', text: 'Votre réponse à côté du corrigé et des éléments attendus.' },
  { title: 'Améliorer', text: 'Vous complétez votre réponse ; la première version reste visible.' },
];

export function Home() {
  usePageFocus('home');
  const s1 = course.sections[0];
  return (
    <>
      <section className="hero">
        <div className="page hero__grid">
          <div className="hero__text">
            <p className="eyebrow">BTS · Culture générale et expression</p>
            <h1 tabIndex={-1}>
              Des méthodes claires pour progresser en culture générale et expression.
            </h1>
            <p className="lead">
              Des cours en vidéo découpés en sections courtes, des exercices guidés et des corrigés pour comparer et
              améliorer vos réponses, à votre rythme.
            </p>
            <div className="cluster hero__actions">
              <a className="btn btn--primary" href={href.course()}>
                Découvrir un cours
                <Icon name="arrowRight" />
              </a>
              <a className="btn btn--secondary" href={href.course()}>
                <Icon name="user" />
                Mon espace
              </a>
            </div>
          </div>

          <div className="hero__preview" aria-label="Aperçu de l’interface d’un exercice" role="img">
            <ExercisePreview question={s1.exercises[1].kind === 'qcm' ? s1.exercises[1] : null} />
          </div>
        </div>
      </section>

      <section className="page how" aria-labelledby="how-title">
        <div className="how__intro">
          <p className="eyebrow">Fonctionnement</p>
          <h2 id="how-title">Quatre gestes, toujours dans le même ordre</h2>
        </div>
        <ol className="steps">
          {STEPS.map((step, i) => (
            <li key={step.title} className="steps__item">
              <span className="steps__num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{step.title}</h3>
              <p className="muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="page principles" aria-labelledby="principles-title">
        <div className="principles__box">
          <h2 id="principles-title">Ce que vous trouverez, et ce que vous ne trouverez pas</h2>
          <ul className="principles__list">
            <li>
              <Icon name="check" />
              <span>
                <strong>Des indices progressifs</strong> quand vous êtes bloqué, avant le corrigé.
              </span>
            </li>
            <li>
              <Icon name="check" />
              <span>
                <strong>Écrire ou dicter</strong> chaque réponse rédigée, puis relire avant d’envoyer.
              </span>
            </li>
            <li>
              <Icon name="check" />
              <span>
                <strong>Un retour direct au passage vidéo</strong> concerné par chaque question.
              </span>
            </li>
            <li>
              <Icon name="x" />
              <span>Ni classement, ni chronomètre, ni note automatique de vos réponses rédigées.</span>
            </li>
          </ul>
          <a className="btn btn--primary" href={href.section(s1.id)}>
            Commencer par la section 1
            <Icon name="arrowRight" />
          </a>
        </div>
      </section>
    </>
  );
}

function ExercisePreview({ question }: { question: { question: string; options: string[] } | null }) {
  if (!question) return null;
  return (
    <div className="preview" aria-hidden="true">
      <div className="preview__bar">
        <span>Section 1 · Exercice 2 sur 6</span>
        <span className="preview__seg">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} data-on={i < 1} data-cur={i === 1} />
          ))}
        </span>
      </div>
      <p className="tag">QCM</p>
      <p className="preview__q">{question.question}</p>
      <ul className="preview__opts">
        {question.options.map((o, i) => (
          <li key={o} data-sel={i === 1}>
            <b>{String.fromCharCode(65 + i)}</b>
            {o}
          </li>
        ))}
      </ul>
      <div className="preview__foot">
        <span className="preview__link">
          <Icon name="play" size={14} /> Revoir le passage 03:10
        </span>
        <span className="preview__btn">Valider</span>
      </div>
    </div>
  );
}
