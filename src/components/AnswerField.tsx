import { useEffect, useId, useRef, useState } from 'react';
import { transcribe, type SimulatedScenario } from '../lib/api';
import { Icon } from './Icon';

/*
 * Champ de réponse rédigée : « Écrire » ou « Dicter ».
 * Le clavier reste toujours disponible ; la dictée s'ouvre en complément.
 * Flux : enregistrer ou importer → transcrire → relire et corriger → utiliser ce texte → valider.
 * Le texte s'ajoute par défaut ; le remplacement demande un choix explicite.
 * Seul l'audio serait transmis au transcripteur — jamais la question ni le corrigé.
 */

type DictationState =
  | { step: 'ready' }
  | { step: 'recording'; seconds: number }
  | { step: 'processing' }
  | { step: 'review'; text: string }
  | { step: 'no-speech' }
  | { step: 'error'; message: string };

const ANNOUNCE: Record<DictationState['step'], string> = {
  ready: '',
  recording: 'Enregistrement simulé en cours.',
  processing: 'Transcription simulée en cours.',
  review: 'Transcription simulée prête. Relisez et corrigez le texte.',
  'no-speech': 'Aucune parole détectée.',
  error: 'Erreur de transcription simulée.',
};

const MAX_AUDIO_BYTES = 24 * 1024 * 1024;

type Props = {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  optional?: boolean;
};

export function AnswerField({ label, hint, value, onChange, rows = 5, optional }: Props) {
  const id = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [dictating, setDictating] = useState(false);
  const [status, setStatus] = useState('');
  // Après la dictée, le focus revient dans le champ de réponse (une fois le panneau fermé)
  const [focusTick, setFocusTick] = useState(0);
  useEffect(() => {
    if (focusTick) textareaRef.current?.focus();
  }, [focusTick]);

  return (
    <div className="answer field">
      <div className="answer__head">
        <label className="field-label" htmlFor={`${id}-answer`}>
          {label}
          {optional && <span className="optional"> (facultatif)</span>}
        </label>
        <div className="seg" role="group" aria-label={`Mode de saisie — ${label}`}>
          <button type="button" aria-pressed={!dictating} onClick={() => setDictating(false)}>
            <Icon name="keyboard" />
            Écrire
          </button>
          <button type="button" aria-pressed={dictating} onClick={() => setDictating(true)}>
            <Icon name="mic" />
            Dicter
          </button>
        </div>
      </div>
      {hint && (
        <p className="field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      )}

      {dictating && (
        <DictationPanel
          hasExisting={value.trim() !== ''}
          onCancel={() => {
            setDictating(false);
            setStatus('Retour à la saisie au clavier.');
            setFocusTick((n) => n + 1);
          }}
          onInsert={(text, mode) => {
            const next = mode === 'replace' || value.trim() === '' ? text : `${value.replace(/\s+$/, '')} ${text}`;
            onChange(next);
            setDictating(false);
            setStatus(
              mode === 'replace'
                ? 'Votre réponse a été remplacée par le texte relu. Vérifiez-la avant de valider.'
                : 'Le texte relu a été ajouté à la fin de votre réponse. Vérifiez-la avant de valider.',
            );
            setFocusTick((n) => n + 1);
          }}
        />
      )}

      <textarea
        ref={textareaRef}
        id={`${id}-answer`}
        className="input"
        rows={rows}
        value={value}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(e) => onChange(e.target.value)}
        spellCheck
        lang="fr"
      />
      <p className="answer__status" role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}

function DictationPanel({
  hasExisting,
  onInsert,
  onCancel,
}: {
  hasExisting: boolean;
  onInsert: (text: string, mode: 'append' | 'replace') => void;
  onCancel: () => void;
}) {
  const id = useId();
  const [state, setState] = useState<DictationState>({ step: 'ready' });
  const [scenario, setScenario] = useState<SimulatedScenario>('text');
  const [mode, setMode] = useState<'append' | 'replace'>('append');
  const [fileError, setFileError] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Minuteur de l'enregistrement simulé
  useEffect(() => {
    if (state.step !== 'recording') return;
    const t = window.setInterval(
      () => setState((s) => (s.step === 'recording' ? { step: 'recording', seconds: s.seconds + 1 } : s)),
      1000,
    );
    return () => window.clearInterval(t);
  }, [state.step]);

  // Le focus suit l'étape pour la navigation clavier
  useEffect(() => {
    const target = panelRef.current?.querySelector<HTMLElement>('[data-autofocus]');
    target?.focus();
  }, [state.step]);

  async function runTranscription() {
    setState({ step: 'processing' });
    // Aucun audio n'est capté ni transmis dans ce prototype.
    const result = await transcribe(null, scenario);
    if (result.kind === 'text') setState({ step: 'review', text: result.text });
    else if (result.kind === 'no-speech') setState({ step: 'no-speech' });
    else setState({ step: 'error', message: result.message });
  }

  function onFile(file: File | undefined) {
    setFileError('');
    if (!file) return;
    if (file.size > MAX_AUDIO_BYTES) {
      setFileError('Ce fichier dépasse 24 Mo. Choisissez un enregistrement plus court.');
      return;
    }
    // Le fichier n'est ni lu ni envoyé : la transcription reste simulée.
    void runTranscription();
  }

  const time = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  return (
    <div className="dictation" ref={panelRef} role="region" aria-label="Dictée">
      <div className="dictation__sim">
        <Icon name="info" size={16} />
        <span>
          Dictée <strong>simulée</strong> : aucun micro n’est utilisé, aucun audio n’est envoyé.
        </span>
      </div>

      <p className="sr-only" role="status">
        {ANNOUNCE[state.step]}
      </p>
      <div>
        {state.step === 'ready' && (
          <div className="stack">
            <div className="cluster">
              <button
                type="button"
                className="btn btn--primary"
                data-autofocus
                onClick={() => setState({ step: 'recording', seconds: 0 })}
              >
                <Icon name="mic" />
                Enregistrer
              </button>
              <button type="button" className="btn btn--secondary" onClick={() => fileRef.current?.click()}>
                <Icon name="upload" />
                Importer un audio
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="audio/*"
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(e) => {
                  onFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
            {fileError && <p className="dictation__error">{fileError}</p>}
            <div className="dictation__scenario">
              <label htmlFor={`${id}-scn`}>Résultat simulé pour l’essai</label>
              <select
                id={`${id}-scn`}
                className="input input--select"
                value={scenario}
                onChange={(e) => setScenario(e.target.value as SimulatedScenario)}
              >
                <option value="text">Texte reconnu</option>
                <option value="no-speech">Absence de parole</option>
                <option value="error">Erreur du service</option>
              </select>
            </div>
          </div>
        )}

        {state.step === 'recording' && (
          <div className="dictation__rec">
            <span className="rec-dot" aria-hidden="true" />
            <p>
              <strong>Enregistrement simulé</strong> · <span className="tabular">{time(state.seconds)}</span>
            </p>
            <div className="cluster">
              <button type="button" className="btn btn--primary" data-autofocus onClick={runTranscription}>
                <Icon name="stop" />
                Arrêter et transcrire
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setState({ step: 'ready' })}>
                Annuler
              </button>
            </div>
          </div>
        )}

        {state.step === 'processing' && (
          <p className="dictation__processing" data-autofocus tabIndex={-1}>
            <Icon name="loader" className="spin" />
            Transcription en cours (simulée)…
          </p>
        )}

        {state.step === 'review' && (
          <div className="stack">
            <div className="field">
              <div className="cluster cluster--between">
                <label className="field-label" htmlFor={`${id}-review`}>
                  Relisez et corrigez le texte
                </label>
                <span className="badge badge--progress">Transcription simulée — démonstration</span>
              </div>
              <p className="field-hint">
                Le texte est transcrit tel quel, sans amélioration. Les erreurs de reconnaissance sont possibles : la
                relecture vous appartient.
              </p>
              <textarea
                id={`${id}-review`}
                className="input"
                rows={3}
                data-autofocus
                value={state.text}
                onChange={(e) => setState({ step: 'review', text: e.target.value })}
                lang="fr"
              />
            </div>
            {hasExisting && (
              <fieldset className="choice-row">
                <legend>Où placer ce texte ?</legend>
                <label>
                  <input type="radio" name={`${id}-mode`} checked={mode === 'append'} onChange={() => setMode('append')} />
                  Ajouter à la fin de ma réponse
                </label>
                <label>
                  <input type="radio" name={`${id}-mode`} checked={mode === 'replace'} onChange={() => setMode('replace')} />
                  Remplacer ma réponse actuelle
                </label>
              </fieldset>
            )}
            {hasExisting && mode === 'replace' && (
              <p className="dictation__error">
                <Icon name="alert" size={18} /> Votre réponse actuelle sera effacée et remplacée.
              </p>
            )}
            <div className="cluster">
              <button
                type="button"
                className="btn btn--primary"
                disabled={state.text.trim() === ''}
                onClick={() => onInsert(state.text.trim(), hasExisting ? mode : 'append')}
              >
                <Icon name="check" />
                Utiliser ce texte dans ma réponse
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setState({ step: 'ready' })}>
                Recommencer
              </button>
            </div>
          </div>
        )}

        {state.step === 'no-speech' && (
          <div className="stack">
            <p className="dictation__msg" data-autofocus tabIndex={-1}>
              <Icon name="mic" />
              Aucune parole détectée. Rapprochez-vous du micro et réessayez, ou écrivez votre réponse.
            </p>
            <div className="cluster">
              <button type="button" className="btn btn--secondary" onClick={() => setState({ step: 'ready' })}>
                Réessayer
              </button>
              <button type="button" className="btn btn--ghost" onClick={onCancel}>
                <Icon name="keyboard" />
                Revenir au clavier
              </button>
            </div>
          </div>
        )}

        {state.step === 'error' && (
          <div className="stack">
            <p className="dictation__msg dictation__msg--error" data-autofocus tabIndex={-1}>
              <Icon name="alert" />
              {state.message} Votre réponse écrite n’a pas été modifiée.
            </p>
            <div className="cluster">
              <button type="button" className="btn btn--secondary" onClick={() => setState({ step: 'ready' })}>
                Réessayer
              </button>
              <button type="button" className="btn btn--ghost" onClick={onCancel}>
                <Icon name="keyboard" />
                Revenir au clavier
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
