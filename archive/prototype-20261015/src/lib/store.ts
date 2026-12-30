import { useSyncExternalStore } from 'react';
import type { ProposalStatus } from '../data/types';

/*
 * Sauvegarde de la démonstration.
 * Les données restent UNIQUEMENT dans ce navigateur (localStorage).
 * Aucune donnée n'est transmise. Aucune sauvegarde entre appareils.
 * Réinitialiser : bouton « Réinitialiser la démonstration » en pied de page,
 * ou dans la console : localStorage.removeItem('capcge-demo-v1'); location.reload()
 */
export const STORAGE_KEY = 'capcge-demo-v1';

export type ExerciseState = {
  choice?: number;
  explanation: string;
  parts: string[];
  complement: string;
  hints: number;
  compared: boolean;
  gaveUp: boolean;
  selfCheck: boolean[];
};

export type SavedReview = {
  status: Exclude<ProposalStatus, 'a-relire'>;
  edited: string;
  errors: string[];
  comment: string;
  audioComment: string | null;
  goodExample: boolean;
  savedAt: string;
};

export type DemoState = {
  exercises: Record<string, ExerciseState>;
  visitedSections: Record<string, true>;
  last: { sectionId: string; exerciseIndex: number | null } | null;
  reviews: Record<string, SavedReview>;
};

const empty: DemoState = { exercises: {}, visitedSections: {}, last: null, reviews: {} };

export const emptyExercise = (): ExerciseState => ({
  explanation: '',
  parts: [],
  complement: '',
  hints: 0,
  compared: false,
  gaveUp: false,
  selfCheck: [],
});

function load(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty;
    return { ...empty, ...(JSON.parse(raw) as Partial<DemoState>) };
  } catch {
    return empty;
  }
}

let state: DemoState = load();
const listeners = new Set<() => void>();

function emit() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* stockage indisponible : la démonstration fonctionne sans persistance */
  }
  listeners.forEach((l) => l());
}

export function setState(update: (s: DemoState) => DemoState) {
  state = update(state);
  emit();
}

export function useDemoState() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}

export function getExercise(s: DemoState, id: string): ExerciseState {
  return s.exercises[id] ?? emptyExercise();
}

export function updateExercise(id: string, patch: Partial<ExerciseState>) {
  setState((s) => ({
    ...s,
    exercises: { ...s.exercises, [id]: { ...getExercise(s, id), ...patch } },
  }));
}

export function markVisited(sectionId: string, exerciseIndex: number | null) {
  setState((s) => ({
    ...s,
    visitedSections: { ...s.visitedSections, [sectionId]: true },
    last: { sectionId, exerciseIndex },
  }));
}

export function saveReview(id: string, review: SavedReview) {
  setState((s) => ({ ...s, reviews: { ...s.reviews, [id]: review } }));
}

export function resetDemo() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* rien à faire */
  }
  state = empty;
  listeners.forEach((l) => l());
}

/** Une réponse est « commencée » dès qu'un champ ou un choix est renseigné. */
export function isStarted(e: ExerciseState) {
  return e.compared || e.choice !== undefined || e.explanation.trim() !== '' || e.parts.some((p) => p.trim() !== '');
}
