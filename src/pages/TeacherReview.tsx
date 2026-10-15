import { useEffect, useId, useMemo, useState } from 'react';
import { Icon, type IconName } from '../components/Icon';
import { Notice } from '../components/Layout';
import { findSection } from '../data/course';
import { ERROR_TYPES, proposals } from '../data/proposals';
import type { Proposal, ProposalStatus } from '../data/types';
import { wordDiff } from '../lib/diff';
import { usePageFocus } from '../lib/router';
import { saveReview, useDemoState, type SavedReview } from '../lib/store';

type Decision = SavedReview['status'];

type Draft = {
  status: Decision | null;
  edited: string;
  errors: string[];
  comment: string;
  audioComment: string | null;
  goodExample: boolean;
};

const DECISIONS: { value: Decision; label: string; icon: IconName; help: string }[] = [
  { value: 'conservee', label: 'Conserver', icon: 'checkCircle', help: 'La proposition est utilisée telle quelle.' },
  { value: 'modifiee', label: 'Modifier', icon: 'pencil', help: 'La version corrigée remplace la proposition.' },
  { value: 'ecartee', label: 'Écarter', icon: 'xCircle', help: 'La proposition n’est pas utilisée.' },
];

const STATUS_TEXT: Record<ProposalStatus, string> = {
  'a-relire': 'À relire',
  conservee: 'Conservée',
  modifiee: 'Modifiée',
  ecartee: 'Écartée',
};

const KIND_TEXT = { qcm: 'QCM', definition: 'Définition', comprehension: 'Compréhension' } as const;

function draftFrom(p: Proposal, saved?: SavedReview): Draft {
  return saved
    ? { ...saved, errors: [...saved.errors] }
    : { status: null, edited: p.original, errors: [], comment: '', audioComment: null, goodExample: false };
}

function sameDraft(a: Draft, b: Draft) {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function TeacherReview() {
  usePageFocus('teacher');
  const state = useDemoState();
  const [currentId, setCurrentId] = useState(proposals[0].id);
  const proposal = proposals.find((p) => p.id === currentId)!;
  const saved = state.reviews[proposal.id];
  const baseline = useMemo(() => draftFrom(proposal, saved), [proposal, saved]);
  const [draft, setDraft] = useState<Draft>(baseline);
  const [message, setMessage] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setDraft(baseline);
  }, [baseline]);

  const dirty = !sameDraft(draft, baseline);

  // Prévenir la perte de modifications non enregistrées en quittant la page
  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', onLeave);
    return () => window.removeEventListener('beforeunload', onLeave);
  }, [dirty]);

  function select(id: string) {
    if (id === currentId) return;
    if (dirty && !window.confirm('Des modifications ne sont pas enregistrées. Les abandonner ?')) return;
    setMessage(null);
    setCurrentId(id);
  }

  function save() {
    if (!draft.status) {
      setMessage({ tone: 'error', text: 'Choisissez une décision : conserver, modifier ou écarter.' });
      return;
    }
    if (draft.status === 'modifiee' && draft.edited.trim() === proposal.original.trim()) {
      setMessage({ tone: 'error', text: 'Vous avez choisi « Modifier », mais la version corrigée est identique à l’original.' });
      return;
    }
    if (draft.status === 'conservee' && draft.edited.trim() !== proposal.original.trim()) {
      setMessage({
        tone: 'error',
        text: 'Le texte a été modifié. Choisissez « Modifier » ou annulez vos changements avant de conserver.',
      });
      return;
    }
    const review: SavedReview = {
      ...draft,
      status: draft.status,
      goodExample: draft.status === 'ecartee' ? false : draft.goodExample,
      savedAt: new Date().toISOString(),
    };
    saveReview(proposal.id, review);
    setMessage({ tone: 'info', text: 'Décision enregistrée dans ce navigateur.' });
  }

  const section = findSection(proposal.sectionId);
  const set = (p: Partial<Draft>) => {
    setMessage(null);
    setDraft((d) => ({ ...d, ...p }));
  };

  return (
    <div className="page teacher">
      <header className="teacher__head">
        <p className="eyebrow">Espace professeur · démonstration</p>
        <h1 tabIndex={-1}>Relecture des propositions</h1>
        <p className="lead">
          Chaque proposition reste en attente tant qu’une décision n’est pas enregistrée. Rien n’est approuvé
          automatiquement.
        </p>
        <Notice tone="sim" icon="alert">
          <strong>Vue de démonstration, sans authentification.</strong> Les propositions sont fictives et ne
          proviennent pas du moteur local.
        </Notice>
      </header>

      <div className="review-layout">
        <nav className="proposal-list" aria-label="Propositions à relire">
          <h2 className="h-xs">Propositions</h2>
          <ul>
            {proposals.map((p) => {
              const s = state.reviews[p.id];
              const status: ProposalStatus = s ? s.status : 'a-relire';
              const sec = findSection(p.sectionId);
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    className="proposal-item"
                    aria-current={p.id === currentId ? 'true' : undefined}
                    onClick={() => select(p.id)}
                  >
                    <span className="proposal-item__top">
                      <span className="tag">{KIND_TEXT[p.kind]}</span>
                      <span className={`badge ${status === 'a-relire' ? 'badge--todo' : status === 'ecartee' ? 'badge--neutral' : 'badge--done'}`}>
                        {STATUS_TEXT[status]}
                      </span>
                    </span>
                    <span className="proposal-item__title">
                      Section {sec?.number} · {p.source.start}–{p.source.end}
                    </span>
                    {s?.goodExample && (
                      <span className="proposal-item__star">
                        <Icon name="star" size={14} /> Bon exemple
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="review-main">
          <div className="review-status" aria-live="polite">
            {dirty ? (
              <span className="badge badge--progress">
                <Icon name="pencil" /> Modifications non enregistrées
              </span>
            ) : saved ? (
              <span className="badge badge--done">
                <Icon name="save" /> Décision enregistrée : {STATUS_TEXT[saved.status].toLowerCase()} ·{' '}
                {new Date(saved.savedAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
              </span>
            ) : (
              <span className="badge badge--todo">
                <Icon name="circle" /> À relire — non approuvée
              </span>
            )}
          </div>

          <section className="panel review-source" aria-labelledby="src-title">
            <h2 id="src-title" className="h-xs">
              Extrait source · Section {section?.number}, {proposal.source.start}–{proposal.source.end}
            </h2>
            <blockquote>{proposal.source.excerpt}</blockquote>
          </section>

          <div className="review-texts">
            <section className="review-text" aria-labelledby="orig-title">
              <h2 id="orig-title" className="h-xs">
                Proposition originale <span className="muted small">(conservée, non modifiable)</span>
              </h2>
              <pre className="mono-block">{proposal.original}</pre>
            </section>
            <section className="review-text">
              <label className="h-xs field-label" htmlFor="edited">
                Version corrigée
              </label>
              <textarea
                id="edited"
                className="input mono"
                rows={7}
                value={draft.edited}
                onChange={(e) => set({ edited: e.target.value })}
              />
              {draft.edited !== proposal.original && (
                <button type="button" className="link-btn" onClick={() => set({ edited: proposal.original })}>
                  Revenir au texte original
                </button>
              )}
            </section>
          </div>

          <section className="panel" aria-labelledby="diff-title">
            <h2 id="diff-title" className="h-xs">
              Comparaison avant / après
            </h2>
            <DiffView before={proposal.original} after={draft.edited} />
          </section>

          <fieldset className="decision">
            <legend className="h-xs">Décision</legend>
            <div className="decision__options">
              {DECISIONS.map((d) => (
                <label key={d.value} className="decision__opt" data-checked={draft.status === d.value}>
                  <input
                    type="radio"
                    name="decision"
                    checked={draft.status === d.value}
                    onChange={() => set({ status: d.value, goodExample: d.value === 'ecartee' ? false : draft.goodExample })}
                  />
                  <Icon name={d.icon} />
                  <span>
                    <strong>{d.label}</strong>
                    <span className="small muted">{d.help}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="errors">
            <legend className="h-xs">Erreurs repérées</legend>
            <div className="chips">
              {ERROR_TYPES.map((err) => {
                const on = draft.errors.includes(err);
                return (
                  <label key={err} className="chip" data-checked={on}>
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() => set({ errors: on ? draft.errors.filter((e) => e !== err) : [...draft.errors, err] })}
                    />
                    {on && <Icon name="check" size={16} />}
                    {err}
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="field">
            <label className="h-xs field-label" htmlFor="comment">
              Commentaire écrit
            </label>
            <textarea
              id="comment"
              className="input"
              rows={3}
              value={draft.comment}
              onChange={(e) => set({ comment: e.target.value })}
            />
          </div>

          <AudioComment value={draft.audioComment} onChange={(v) => set({ audioComment: v })} />

          <label className="good-example" data-disabled={draft.status === 'ecartee'}>
            <input
              type="checkbox"
              checked={draft.goodExample}
              disabled={draft.status === 'ecartee'}
              onChange={(e) => set({ goodExample: e.target.checked })}
            />
            <Icon name="star" />
            <span>
              <strong>Bon exemple pour les prochaines versions</strong>
              <span className="small muted">
                {draft.status === 'ecartee'
                  ? 'Indisponible pour une proposition écartée.'
                  : 'Pris en compte seulement après « Enregistrer la décision ».'}
              </span>
            </span>
          </label>

          <div className="review-actions">
            {message && (
              <p className={`review-msg review-msg--${message.tone}`} role={message.tone === 'error' ? 'alert' : 'status'}>
                <Icon name={message.tone === 'error' ? 'alert' : 'checkCircle'} />
                {message.text}
              </p>
            )}
            <div className="cluster">
              <button type="button" className="btn btn--primary" onClick={save} disabled={!dirty && Boolean(saved)}>
                <Icon name="save" />
                Enregistrer la décision
              </button>
              {dirty && (
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => {
                    setDraft(baseline);
                    setMessage(null);
                  }}
                >
                  Annuler les modifications
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DiffView({ before, after }: { before: string; after: string }) {
  const parts = useMemo(() => wordDiff(before, after), [before, after]);
  if (before === after) return <p className="muted small">Aucune différence : la version corrigée est identique à l’original.</p>;
  return (
    <>
      <p className="diff-legend small muted">
        <del>texte retiré</del> <ins>texte ajouté</ins>
      </p>
      <p className="diff mono-block">
        {parts.map((p, i) =>
          p.type === 'same' ? (
            <span key={i}>{p.text}</span>
          ) : p.type === 'del' ? (
            <del key={i}>{p.text}</del>
          ) : (
            <ins key={i}>{p.text}</ins>
          ),
        )}
      </p>
    </>
  );
}

function AudioComment({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const id = useId();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!recording) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [recording]);

  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="audio-comment" role="group" aria-labelledby={`${id}-t`}>
      <p className="h-xs" id={`${id}-t`}>
        Commentaire audio <span className="badge badge--progress">Simulé</span>
      </p>
      {recording ? (
        <div className="cluster">
          <span className="rec-dot" aria-hidden="true" />
          <span role="status">
            Enregistrement simulé · <span className="tabular">{fmt(seconds)}</span>
          </span>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => {
              setRecording(false);
              onChange(`Commentaire audio simulé · ${fmt(Math.max(seconds, 1))} (aucun son capté)`);
            }}
          >
            <Icon name="stop" /> Arrêter
          </button>
        </div>
      ) : value ? (
        <div className="cluster">
          <span className="audio-chip">
            <Icon name="message" size={16} /> {value}
          </span>
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => onChange(null)}>
            Supprimer
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          onClick={() => {
            setSeconds(0);
            setRecording(true);
          }}
        >
          <Icon name="mic" /> Enregistrer un commentaire audio
        </button>
      )}
      <p className="small muted">Aucun micro n’est utilisé dans ce prototype.</p>
    </div>
  );
}
