import { useEffect, useId, type ReactNode } from 'react';
import { AnswerField } from '../components/AnswerField';
import { Icon } from '../components/Icon';
import type { ComprehensionExercise, DefinitionExercise, Exercise, QcmExercise, Section } from '../data/types';
import { href, usePageFocus } from '../lib/router';
import { getExercise, isStarted, markVisited, updateExercise, useDemoState, type ExerciseState } from '../lib/store';

const KIND_LABEL: Record<Exercise['kind'], string> = {
  qcm: 'QCM',
  definition: 'Définition',
  comprehension: 'Compréhension',
};

type Primary = { label: string; onClick?: () => void; href?: string; disabled?: boolean; hint?: string };

export function ExercisePage({ section, index }: { section: Section; index: number }) {
  const exercise = section.exercises[index - 1];
  usePageFocus(`ex-${exercise.id}`);
  const state = useDemoState();
  const st = getExercise(state, exercise.id);
  const total = section.exercises.length;
  const passage = section.passages.find((p) => p.id === exercise.passageId);

  useEffect(() => {
    markVisited(section.id, index);
  }, [section.id, index]);

  const patch = (p: Partial<ExerciseState>) => updateExercise(exercise.id, p);

  const nextHref = index < total ? href.exercise(section.id, index + 1) : href.section(section.id);
  const nextLabel = index < total ? 'Exercice suivant' : 'Terminer la section';
  const next: Primary = { label: nextLabel, href: nextHref };

  let primary: Primary;
  let body: ReactNode;

  if (exercise.kind === 'qcm') {
    primary = st.compared
      ? next
      : {
          label: 'Valider ma réponse',
          disabled: st.choice === undefined,
          hint: st.choice === undefined ? 'Choisissez une réponse pour valider.' : undefined,
          onClick: () => patch({ compared: true }),
        };
    body = <QcmBody ex={exercise} st={st} patch={patch} />;
  } else if (exercise.kind === 'definition') {
    const empty = (st.parts[0] ?? '').trim() === '';
    primary = st.compared
      ? next
      : {
          label: 'Comparer à la définition',
          disabled: empty,
          hint: empty ? 'Écrivez votre définition, ou utilisez « Je ne sais pas ».' : undefined,
          onClick: () => patch({ compared: true }),
        };
    body = <DefinitionBody ex={exercise} st={st} patch={patch} />;
  } else {
    const empty = exercise.parts.every((_, i) => (st.parts[i] ?? '').trim() === '');
    primary = st.compared
      ? next
      : {
          label: 'Comparer au corrigé',
          disabled: empty,
          hint: empty ? 'Rédigez une réponse, même courte. Des indices sont disponibles.' : undefined,
          onClick: () => patch({ compared: true }),
        };
    body = <ComprehensionBody ex={exercise} st={st} patch={patch} />;
  }

  return (
    <div className="page exercise">
      <div className="ex-top">
        <a className="back-link" href={href.section(section.id)}>
          <Icon name="arrowLeft" size={18} />
          <span>
            Section {section.number}
            <span className="ex-top__title"> · {section.title}</span>
          </span>
        </a>
        <ExerciseNav section={section} index={index} />
      </div>

      <article className="ex-card" aria-labelledby="ex-question">
        <div className="ex-meta">
          <span className="tag">{KIND_LABEL[exercise.kind]}</span>
          {passage && (
            <a className="passage-link" href={href.section(section.id, passage.id)}>
              <Icon name="play" size={16} />
              Revoir le passage <span className="tabular">{passage.start}–{passage.end}</span>
            </a>
          )}
        </div>

        {'caseText' in exercise && exercise.caseText && (
          <aside className="case" aria-label="Cas à analyser">
            <p className="case__label">Cas à analyser</p>
            <p>{exercise.caseText}</p>
          </aside>
        )}

        <h1 id="ex-question" className="ex-question" tabIndex={-1}>
          {exercise.question}
        </h1>

        {body}
      </article>

      <div className="ex-actions">
        <div className="ex-actions__inner">
          {index > 1 ? (
            <a className="btn btn--ghost" href={href.exercise(section.id, index - 1)} aria-label="Exercice précédent">
              <Icon name="arrowLeft" />
              Précédent
            </a>
          ) : (
            <span />
          )}
          <div className="ex-actions__main">
            {primary.hint && <p className="ex-actions__hint">{primary.hint}</p>}
            {primary.href ? (
              <a className="btn btn--primary" href={primary.href}>
                {primary.label}
                <Icon name="arrowRight" />
              </a>
            ) : (
              <button
                type="button"
                className="btn btn--primary"
                onClick={primary.onClick}
                disabled={primary.disabled}
              >
                {primary.label}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ExerciseNav({ section, index }: { section: Section; index: number }) {
  const state = useDemoState();
  return (
    <nav className="ex-nav" aria-label="Exercices de la section">
      <p className="ex-nav__count">
        Exercice <strong>{index}</strong> sur {section.exercises.length}
      </p>
      <ol className="ex-nav__list">
        {section.exercises.map((e, i) => {
          const st = getExercise(state, e.id);
          const status = st.compared ? 'done' : isStarted(st) ? 'progress' : 'todo';
          const label = { done: 'comparé au corrigé', progress: 'commencé', todo: 'à faire' }[status];
          return (
            <li key={e.id}>
              <a
                href={href.exercise(section.id, i + 1)}
                data-status={status}
                aria-current={i + 1 === index ? 'step' : undefined}
                aria-label={`Exercice ${i + 1}, ${KIND_LABEL[e.kind]}, ${label}`}
              >
                {status === 'done' && <Icon name="check" size={12} />}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/* ───────── QCM ───────── */

function QcmBody({ ex, st, patch }: { ex: QcmExercise; st: ExerciseState; patch: (p: Partial<ExerciseState>) => void }) {
  const name = useId();
  const validated = st.compared;
  const right = st.choice === ex.correctIndex;
  return (
    <>
      <fieldset className="options" disabled={validated}>
        <legend className="sr-only">Choisissez une réponse</legend>
        {ex.options.map((opt, i) => {
          const isCorrect = i === ex.correctIndex;
          const isChosen = i === st.choice;
          const state = validated ? (isCorrect ? 'correct' : isChosen ? 'wrong' : 'idle') : isChosen ? 'chosen' : 'idle';
          return (
            <label key={i} className="option" data-state={state}>
              <input type="radio" name={name} checked={isChosen} onChange={() => patch({ choice: i })} />
              <span className="option__letter" aria-hidden="true">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="option__text">{opt}</span>
              {validated && isCorrect && (
                <span className="badge badge--done">
                  <Icon name="checkCircle" /> Bonne réponse
                </span>
              )}
              {validated && isChosen && !isCorrect && (
                <span className="badge badge--danger">
                  <Icon name="xCircle" /> Votre choix
                </span>
              )}
            </label>
          );
        })}
      </fieldset>

      {validated && (
        <div className="correction" role="status">
          <p className="correction__title">
            {right ? (
              <>
                <Icon name="checkCircle" /> C’est la bonne réponse.
              </>
            ) : (
              <>
                <Icon name="info" /> Ce n’est pas la bonne réponse.
              </>
            )}
          </p>
          <p>{ex.feedback}</p>
        </div>
      )}

      <AnswerField
        label="Expliquer mon choix"
        optional
        hint="Pour vous entraîner à justifier. Cette explication n’est pas notée."
        rows={3}
        value={st.explanation}
        onChange={(v) => patch({ explanation: v })}
      />
    </>
  );
}

/* ───────── Définition ───────── */

function DefinitionBody({
  ex,
  st,
  patch,
}: {
  ex: DefinitionExercise;
  st: ExerciseState;
  patch: (p: Partial<ExerciseState>) => void;
}) {
  const answer = st.parts[0] ?? '';
  if (!st.compared) {
    return (
      <>
        <AnswerField label="Votre définition" value={answer} rows={4} onChange={(v) => patch({ parts: [v] })} />
        <button type="button" className="btn btn--secondary idk" onClick={() => patch({ compared: true, gaveUp: true })}>
          <Icon name="help" />
          Je ne sais pas : lire la définition
        </button>
      </>
    );
  }
  return (
    <>
      {answer.trim() !== '' && <InitialAnswer label="Votre définition" text={answer} />}
      <div className="correction" role="status">
        <p className="correction__title">
          <Icon name="book" /> Définition : {ex.notion.toLowerCase()}
        </p>
        <p>{ex.correction}</p>
        {st.gaveUp && answer.trim() === '' && (
          <p className="small muted">Vous avez consulté la définition sans répondre. Essayez de la reformuler ci-dessous.</p>
        )}
      </div>
      <AnswerField
        label={answer.trim() ? 'Compléter ma définition' : 'Reformuler la définition avec mes mots'}
        hint="Votre première réponse reste affichée au-dessus."
        rows={3}
        value={st.complement}
        onChange={(v) => patch({ complement: v })}
      />
    </>
  );
}

/* ───────── Compréhension ───────── */

function ComprehensionBody({
  ex,
  st,
  patch,
}: {
  ex: ComprehensionExercise;
  st: ExerciseState;
  patch: (p: Partial<ExerciseState>) => void;
}) {
  const setPart = (i: number, v: string) => {
    const parts = [...st.parts];
    parts[i] = v;
    patch({ parts });
  };

  return (
    <>
      {st.compared ? (
        <div className="stack">
          {ex.parts.map((p, i) => (
            <InitialAnswer key={p.label} label={p.label} text={st.parts[i] ?? ''} />
          ))}
        </div>
      ) : (
        <div className="stack-lg">
          {ex.parts.map((p, i) => (
            <AnswerField key={p.label} label={p.label} value={st.parts[i] ?? ''} onChange={(v) => setPart(i, v)} />
          ))}
        </div>
      )}

      {!st.compared && (
        <section className="hints" aria-labelledby={`hints-${ex.id}`}>
          <h2 id={`hints-${ex.id}`} className="hints__title">
            <Icon name="lightbulb" /> Besoin d’aide ?
          </h2>
          {st.hints > 0 && (
            <ol className="hints__list">
              {ex.hints.slice(0, st.hints).map((h, i) => (
                <li key={i}>
                  <span className="hints__n">Indice {i + 1}</span>
                  <p>{h}</p>
                </li>
              ))}
            </ol>
          )}
          {st.hints < 2 ? (
            <button type="button" className="btn btn--secondary btn--sm" onClick={() => patch({ hints: st.hints + 1 })}>
              {st.hints === 0 ? 'Afficher un indice' : 'Afficher une aide plus précise'}
            </button>
          ) : (
            <button type="button" className="link-btn" onClick={() => patch({ compared: true, gaveUp: true })}>
              Toujours bloqué ? Voir le corrigé sans répondre
            </button>
          )}
        </section>
      )}

      {st.compared && (
        <>
          <div className="correction" role="status">
            <p className="correction__title">
              <Icon name="clipboard" /> Corrigé
            </p>
            <p>{ex.correction}</p>
            <fieldset className="expected">
              <legend>Éléments attendus — cochez ceux qui figurent dans votre réponse</legend>
              {ex.expected.map((item, i) => (
                <label key={item} className="expected__item">
                  <input
                    type="checkbox"
                    checked={Boolean(st.selfCheck[i])}
                    onChange={(e) => {
                      const selfCheck = [...st.selfCheck];
                      selfCheck[i] = e.target.checked;
                      patch({ selfCheck });
                    }}
                  />
                  <span>{item}</span>
                </label>
              ))}
              <p className="small muted">Ce repérage vous aide à voir ce qui manque. Il n’est pas noté.</p>
            </fieldset>
          </div>
          <AnswerField
            label="Compléter ma réponse"
            hint="Ajoutez ce qui manquait. Votre réponse initiale reste affichée et séparée."
            rows={4}
            value={st.complement}
            onChange={(v) => patch({ complement: v })}
          />
        </>
      )}
    </>
  );
}

function InitialAnswer({ label, text }: { label: string; text: string }) {
  return (
    <div className="initial">
      <p className="initial__label">
        {label} <span className="muted">— réponse initiale, conservée</span>
      </p>
      <p className="initial__text">{text.trim() ? text : <em className="muted">Aucune réponse rédigée.</em>}</p>
    </div>
  );
}
