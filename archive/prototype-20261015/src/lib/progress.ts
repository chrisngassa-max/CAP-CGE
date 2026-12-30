import { course } from '../data/course';
import type { Section } from '../data/types';
import { getExercise, isStarted, type DemoState } from './store';

export type SectionStatus = 'todo' | 'progress' | 'done';

export function sectionProgress(s: DemoState, section: Section) {
  const states = section.exercises.map((e) => getExercise(s, e.id));
  const compared = states.filter((e) => e.compared).length;
  const started = states.some(isStarted) || Boolean(s.visitedSections[section.id]);
  const status: SectionStatus = compared === section.exercises.length ? 'done' : started ? 'progress' : 'todo';
  return { compared, total: section.exercises.length, status };
}

export function courseProgress(s: DemoState) {
  let compared = 0;
  let total = 0;
  for (const section of course.sections) {
    const p = sectionProgress(s, section);
    compared += p.compared;
    total += p.total;
  }
  return { compared, total };
}

export const STATUS_LABEL: Record<SectionStatus, string> = {
  todo: 'À commencer',
  progress: 'En cours',
  done: 'Exercices comparés',
};

export function formatDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}
