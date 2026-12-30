// Modèle de contenu. Les futurs exports du moteur pédagogique (Qwen + relecture
// professeur) devront être convertis vers ces types — voir src/lib/api.ts.

export type Passage = {
  id: string;
  start: string; // « mm:ss »
  end: string;
  title: string;
};

export type QcmExercise = {
  kind: 'qcm';
  id: string;
  passageId: string;
  caseText?: string;
  question: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  feedback: string;
};

export type DefinitionExercise = {
  kind: 'definition';
  id: string;
  passageId: string;
  notion: string;
  question: string;
  correction: string;
};

export type ComprehensionExercise = {
  kind: 'comprehension';
  id: string;
  passageId: string;
  caseText?: string;
  question: string;
  /** Une consigne en deux étapes distinctes affiche deux champs. */
  parts: { label: string }[];
  hints: [string, string];
  correction: string;
  expected: string[];
};

export type Exercise = QcmExercise | DefinitionExercise | ComprehensionExercise;

export type Section = {
  id: string;
  number: number;
  title: string;
  objective: string;
  duration: number; // minutes
  video: { available: false } | { available: true; src: string };
  pdf: { available: false; label: string } | { available: true; label: string; href: string };
  passages: Passage[];
  exercises: Exercise[];
};

export type Course = {
  id: string;
  title: string;
  subject: string;
  objective: string;
  sections: Section[];
};

/* Relecture professeur */

export type ProposalStatus = 'a-relire' | 'conservee' | 'modifiee' | 'ecartee';

export type Proposal = {
  id: string;
  sectionId: string;
  kind: Exercise['kind'];
  source: { start: string; end: string; excerpt: string };
  /** Texte brut proposé par le moteur local, jamais modifié. */
  original: string;
};
