import type { Course } from './types';

/*
 * DONNÉES FICTIVES — DÉMONSTRATION DE L'INTERFACE
 * Ce cours n'est pas un cours réel du professeur. Il sert uniquement à tester
 * la présentation. Les découpages, passages et exercices sont inventés.
 * Jeu représentatif volontairement réduit : il ne remplit pas les fourchettes
 * de la politique pédagogique (4–6 QCM, 2–3 compréhensions, 1–3 définitions).
 */
export const course: Course = {
  id: 'demo-ecriture-personnelle',
  subject: 'Culture générale et expression',
  title: 'Construire une réponse argumentée',
  objective:
    'Comprendre une question d’écriture personnelle, trouver des arguments solides et rédiger une réponse claire.',
  sections: [
    {
      id: 's1',
      number: 1,
      title: 'Comprendre la question posée',
      objective: 'Repérer les mots-clés et reformuler la question avant de chercher des idées.',
      duration: 14,
      video: { available: false },
      pdf: { available: false, label: 'Fiche méthode — analyser la question' },
      passages: [
        { id: 's1p1', start: '00:00', end: '03:10', title: 'Pourquoi lire la question lentement' },
        { id: 's1p2', start: '03:10', end: '07:45', title: 'Repérer les mots-clés' },
        { id: 's1p3', start: '07:45', end: '14:00', title: 'Reformuler sans trahir la question' },
      ],
      exercises: [
        {
          kind: 'qcm',
          id: 's1e1',
          passageId: 's1p1',
          question: 'Avant de chercher des idées, que faut-il faire en premier ?',
          options: [
            'Lire la question lentement et repérer ce qu’elle demande exactement.',
            'Écrire tout de suite une introduction pour gagner du temps.',
            'Chercher un exemple célèbre que l’on connaît bien.',
          ],
          correctIndex: 0,
          feedback:
            'Une réponse hors sujet vient souvent d’une lecture trop rapide. On commence par comprendre ce qui est demandé.',
        },
        {
          kind: 'qcm',
          id: 's1e2',
          passageId: 's1p2',
          question: 'Dans « Faut-il toujours dire la vérité ? », quel mot change le plus le sens de la question ?',
          options: ['« Faut-il »', '« toujours »', '« dire »'],
          correctIndex: 1,
          feedback:
            '« Toujours » oblige à envisager les exceptions : la question ne porte pas seulement sur la vérité, mais sur ses limites.',
        },
        {
          kind: 'qcm',
          id: 's1e3',
          passageId: 's1p3',
          question: 'Une bonne reformulation de la question…',
          options: [
            'ajoute un thème voisin pour enrichir le sujet.',
            'garde le même sens avec des mots plus simples.',
            'donne déjà la réponse pour rassurer le lecteur.',
          ],
          correctIndex: 1,
          feedback: 'Reformuler, c’est vérifier qu’on a compris : le sens doit rester identique.',
        },
        {
          kind: 'definition',
          id: 's1e4',
          passageId: 's1p2',
          notion: 'Mot-clé',
          question: 'Qu’est-ce qu’un mot-clé dans une question d’écriture personnelle ?',
          correction:
            'Un mot-clé est un mot dont le sens oriente la réponse : si on l’oublie ou si on le comprend mal, on répond à une autre question.',
        },
        {
          kind: 'comprehension',
          id: 's1e5',
          passageId: 's1p3',
          caseText:
            'Inès doit répondre à la question « Le travail est-il seulement un moyen de gagner sa vie ? ». Elle écrit : « Le travail permet de gagner de l’argent pour payer son loyer et ses courses. »',
          question: 'Pourquoi la réponse d’Inès est-elle incomplète ?',
          parts: [{ label: 'Votre réponse' }],
          hints: [
            'Relisez la question : quel petit mot limite le sens de « moyen de gagner sa vie » ?',
            'Le mot « seulement » invite à chercher ce que le travail apporte d’autre que l’argent.',
          ],
          correction:
            'Inès répond seulement à la partie évidente de la question. Le mot « seulement » demande d’examiner aussi d’autres apports du travail.',
          expected: [
            'Le mot « seulement » est repéré.',
            'La réponse d’Inès ne parle que de l’argent.',
            'Il faut envisager d’autres apports du travail (lien social, utilité, fierté…).',
          ],
        },
        {
          kind: 'comprehension',
          id: 's1e6',
          passageId: 's1p3',
          question: 'Reformulez la question « Faut-il toujours dire la vérité ? », puis indiquez le mot-clé principal.',
          parts: [{ label: '1. Votre reformulation' }, { label: '2. Le mot-clé principal' }],
          hints: [
            'Utilisez des mots simples : « Est-ce qu’on doit… ».',
            'Pour le mot-clé, cherchez le mot qui oblige à parler des exceptions.',
          ],
          correction:
            'Exemple : « Doit-on dire la vérité dans toutes les situations, sans exception ? » Le mot-clé principal est « toujours ».',
          expected: ['Le sens de la question est conservé.', 'L’idée de « toutes les situations » apparaît.', '« Toujours » est identifié.'],
        },
      ],
    },
    {
      id: 's2',
      number: 2,
      title: 'Chercher des arguments et des exemples',
      objective: 'Distinguer un argument d’un exemple et puiser dans ses lectures et son expérience.',
      duration: 19,
      video: { available: false },
      pdf: { available: false, label: 'Fiche méthode — arguments et exemples' },
      passages: [
        { id: 's2p1', start: '00:00', end: '06:20', title: 'Argument ou exemple ?' },
        { id: 's2p2', start: '06:20', end: '12:40', title: 'Où trouver ses exemples' },
        { id: 's2p3', start: '12:40', end: '19:00', title: 'Expliquer l’exemple' },
      ],
      exercises: [
        {
          kind: 'qcm',
          id: 's2e1',
          passageId: 's2p1',
          question: 'Quelle phrase est un argument ?',
          options: [
            'Dans Les Misérables, Jean Valjean vole du pain.',
            'Mentir peut parfois protéger une personne fragile.',
            'J’ai lu un article sur ce sujet l’année dernière.',
          ],
          correctIndex: 1,
          feedback: 'Un argument est une idée générale qui soutient une position. Les deux autres phrases sont des faits ou des exemples.',
        },
        {
          kind: 'qcm',
          id: 's2e2',
          passageId: 's2p2',
          question: 'Un exemple tiré de votre expérience personnelle…',
          options: [
            'est interdit dans une réponse argumentée.',
            'est utile s’il est précis et expliqué.',
            'suffit à lui seul à prouver une idée.',
          ],
          correctIndex: 1,
          feedback: 'L’expérience personnelle est acceptée, à condition d’être précise et reliée clairement à l’argument.',
        },
        {
          kind: 'definition',
          id: 's2e3',
          passageId: 's2p1',
          notion: 'Argument',
          question: 'Qu’est-ce qu’un argument ?',
          correction: 'Un argument est une idée générale qui justifie une position et que l’on illustre ensuite par un exemple.',
        },
        {
          kind: 'comprehension',
          id: 's2e4',
          passageId: 's2p3',
          caseText:
            'Lucas écrit : « Les réseaux sociaux isolent les jeunes. Par exemple, Instagram. »',
          question: 'Qu’est-ce qui manque à l’exemple de Lucas pour convaincre ?',
          parts: [{ label: 'Votre réponse' }],
          hints: [
            'Le lecteur sait-il ce qui se passe précisément sur Instagram ?',
            'Il faut décrire une situation précise, puis expliquer en quoi elle montre l’isolement.',
          ],
          correction:
            'L’exemple est seulement nommé. Il faut décrire une situation précise et expliquer le lien avec l’idée d’isolement.',
          expected: ['L’exemple n’est pas développé.', 'Il manque une situation précise.', 'Il manque l’explication du lien avec l’argument.'],
        },
      ],
    },
    {
      id: 's3',
      number: 3,
      title: 'Organiser son raisonnement',
      objective: 'Choisir un plan simple et ordonner ses paragraphes.',
      duration: 15,
      video: { available: false },
      pdf: { available: false, label: 'Fiche méthode — le plan' },
      passages: [
        { id: 's3p1', start: '00:00', end: '07:30', title: 'Un paragraphe, une idée' },
        { id: 's3p2', start: '07:30', end: '15:00', title: 'Ordonner du plus simple au plus fort' },
      ],
      exercises: [
        {
          kind: 'qcm',
          id: 's3e1',
          passageId: 's3p1',
          question: 'Combien d’idées principales développe un paragraphe ?',
          options: ['Une seule.', 'Deux, pour être complet.', 'Autant que possible.'],
          correctIndex: 0,
          feedback: 'Un paragraphe développe une idée principale : le lecteur suit plus facilement le raisonnement.',
        },
        {
          kind: 'qcm',
          id: 's3e2',
          passageId: 's3p2',
          question: 'Où placer l’argument le plus fort ?',
          options: ['Au début, pour s’en débarrasser.', 'À la fin, pour terminer sur une impression forte.', 'Dans l’introduction.'],
          correctIndex: 1,
          feedback: 'On progresse généralement du plus simple au plus convaincant.',
        },
        {
          kind: 'comprehension',
          id: 's3e3',
          passageId: 's3p2',
          caseText:
            'Sarah a trois idées : (a) le sport améliore la santé ; (b) le sport apprend à respecter des règles ; (c) le sport crée des liens entre des personnes très différentes.',
          question: 'Dans quel ordre Sarah peut-elle présenter ses idées ? Justifiez brièvement.',
          parts: [{ label: 'Votre réponse' }],
          hints: ['Quelle idée est la plus évidente pour tout le monde ?', 'Quelle idée est la plus riche à développer et la plus surprenante ?'],
          correction:
            'Un ordre possible : (a), puis (b), puis (c). On part de l’idée la plus évidente vers la plus riche. D’autres ordres sont acceptables s’ils sont justifiés.',
          expected: ['Un ordre est proposé.', 'L’ordre est justifié.', 'La progression va du plus simple au plus fort.'],
        },
      ],
    },
    {
      id: 's4',
      number: 4,
      title: 'Rédiger et se relire',
      objective: 'Rédiger des phrases claires et se relire avec une méthode.',
      duration: 13,
      video: { available: false },
      pdf: { available: false, label: 'Fiche méthode — relecture' },
      passages: [
        { id: 's4p1', start: '00:00', end: '06:00', title: 'Des phrases courtes et liées' },
        { id: 's4p2', start: '06:00', end: '13:00', title: 'Se relire en deux passages' },
      ],
      exercises: [
        {
          kind: 'qcm',
          id: 's4e1',
          passageId: 's4p1',
          question: 'Quel connecteur introduit une conséquence ?',
          options: ['« Pourtant »', '« Donc »', '« Par exemple »'],
          correctIndex: 1,
          feedback: '« Donc » introduit une conséquence ; « pourtant » une opposition ; « par exemple » une illustration.',
        },
        {
          kind: 'qcm',
          id: 's4e2',
          passageId: 's4p2',
          question: 'Pourquoi se relire en deux passages ?',
          options: [
            'Pour vérifier d’abord le sens, puis l’orthographe.',
            'Pour recopier le texte au propre deux fois.',
            'Pour allonger la réponse.',
          ],
          correctIndex: 0,
          feedback: 'On ne voit pas les mêmes erreurs quand on lit pour le sens et quand on lit pour la langue.',
        },
        {
          kind: 'comprehension',
          id: 's4e3',
          passageId: 's4p2',
          caseText: 'Phrase d’un étudiant : « Les jeunes lisent moins, il y a les écrans, c’est un problème pour la concentration et aussi pour l’école. »',
          question: 'Avant de rédiger, repérez le problème de cette phrase. Puis réécrivez-la plus clairement.',
          parts: [{ label: '1. Avant rédaction : le problème repéré' }, { label: '2. Après rédaction : votre phrase réécrite' }],
          hints: [
            'Comptez les idées contenues dans cette seule phrase.',
            'Séparez les idées et ajoutez un connecteur qui montre la cause ou la conséquence.',
          ],
          correction:
            'La phrase juxtapose plusieurs idées sans lien logique. Exemple : « Les jeunes lisent moins, car les écrans occupent leur temps libre. Cela peut nuire à leur concentration, donc à leur travail scolaire. »',
          expected: ['Plusieurs idées sans lien sont repérées.', 'La phrase est découpée.', 'Un connecteur logique est ajouté.'],
        },
      ],
    },
  ],
};

export function findSection(id: string) {
  return course.sections.find((s) => s.id === id);
}

export const allExercises = course.sections.flatMap((s) => s.exercises.map((e) => ({ section: s, exercise: e })));
