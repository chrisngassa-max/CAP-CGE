import type { Proposal } from './types';

/*
 * DONNÉES FICTIVES — propositions inventées pour montrer l'interface de relecture.
 * Elles imitent la forme des propositions d'un moteur local ; ce ne sont pas
 * des sorties réelles de Qwen.
 */
export const proposals: Proposal[] = [
  {
    id: 'p1',
    sectionId: 's1',
    kind: 'qcm',
    source: {
      start: '03:10',
      end: '04:20',
      excerpt:
        '« … dans une question, certains petits mots changent tout. Toujours, seulement, vraiment : si vous passez à côté, vous répondez à une autre question. »',
    },
    original:
      'Question : Quel mot est important dans une question ?\nA. Toujours\nB. Les mots importants\nC. Le verbe\nRéponse : A',
  },
  {
    id: 'p2',
    sectionId: 's2',
    kind: 'definition',
    source: {
      start: '00:40',
      end: '02:15',
      excerpt:
        '« L’argument, c’est l’idée qui défend votre position. L’exemple, c’est ce qui la rend concrète. Les deux vont ensemble. »',
    },
    original:
      'Définissez la notion d’argument en vous appuyant sur les éléments du cours et en mobilisant vos connaissances personnelles.\nCorrigé : un argument est une idée.',
  },
  {
    id: 'p3',
    sectionId: 's3',
    kind: 'comprehension',
    source: {
      start: '07:30',
      end: '09:05',
      excerpt: '« Gardez l’idée la plus forte pour la fin : c’est elle que le correcteur aura en tête en refermant votre copie. »',
    },
    original:
      'Question : Pourquoi faut-il garder l’argument le plus fort pour la fin ?\nIndice 1 : Pensez au lecteur.\nIndice 2 : Pensez au lecteur à la fin.\nCorrigé : Pour terminer sur une impression forte.',
  },
];

export const ERROR_TYPES = [
  'Question ambiguë',
  'Doublon',
  'Distracteur évident',
  'Preuve insuffisante dans le passage',
  'Consigne trop complexe',
  'Définition inutile',
  'Corrigé incomplet',
] as const;
