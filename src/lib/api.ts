/*
 * Futurs points de connexion serveur.
 *
 * Dans ce prototype, AUCUN appel réseau n'est effectué. Tout est simulé ici,
 * et uniquement ici, pour que l'intégration au moteur pédagogique existant
 * se fasse en remplaçant ce fichier.
 *
 * Règles à conserver lors du branchement réel :
 *  - la transcription passe par le serveur du professeur (Whisper local ou
 *    adaptateur OpenAI /v1/audio/transcriptions) ; la clé reste un secret
 *    serveur, jamais dans le code livré au navigateur ;
 *  - seul l'audio est transmis : ni la question, ni le corrigé, ni les
 *    éléments attendus ;
 *  - le transcripteur ne reformule, ne complète et n'évalue rien ;
 *  - une transcription ne valide jamais une réponse.
 */

export type TranscriptionOutcome =
  | { kind: 'text'; text: string; simulated: true }
  | { kind: 'no-speech'; simulated: true }
  | { kind: 'error'; message: string; simulated: true };

export type SimulatedScenario = 'text' | 'no-speech' | 'error';

const SAMPLE_TEXTS = [
  'je pense que le mot important c’est toujours parce qu’il oblige à parler des exceptions',
  'il faudrait expliquer l’exemple et dire en quoi il montre l’idée',
  'd’abord la santé ensuite les règles et à la fin les liens entre les personnes',
];

let sampleIndex = 0;

/**
 * Simulation de la future route serveur POST /api/transcriptions.
 * Le paramètre `audio` est accepté pour garder la signature réelle,
 * mais il n'est ni lu ni envoyé.
 */
export async function transcribe(_audio: Blob | null, scenario: SimulatedScenario): Promise<TranscriptionOutcome> {
  await new Promise((r) => setTimeout(r, 1400));
  if (scenario === 'no-speech') return { kind: 'no-speech', simulated: true };
  if (scenario === 'error') {
    return { kind: 'error', message: 'Le service de transcription n’a pas répondu (erreur simulée).', simulated: true };
  }
  const text = SAMPLE_TEXTS[sampleIndex % SAMPLE_TEXTS.length];
  sampleIndex += 1;
  return { kind: 'text', text, simulated: true };
}

/*
 * Autres points prévus (non implémentés) :
 *  - GET  /api/cours/:id            → export du cours validé par le professeur
 *  - POST /api/reponses             → sauvegarde des réponses (comptes à prévoir)
 *  - POST /api/relecture/:id        → décision professeur enregistrée
 */
