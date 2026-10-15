import { STATUS_LABEL, type SectionStatus } from '../lib/progress';
import { Icon } from './Icon';

// Le statut est toujours donné par une icône ET un texte, jamais par la couleur seule.
export function StatusBadge({ status }: { status: SectionStatus }) {
  const icon = status === 'done' ? 'checkCircle' : status === 'progress' ? 'halfCircle' : 'circle';
  return (
    <span className={`badge badge--${status}`}>
      <Icon name={icon} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function MissingMedia({ kind }: { kind: 'video' | 'pdf' }) {
  if (kind === 'video') {
    return (
      <figure className="media-missing" aria-label="Vidéo non disponible">
        <div className="media-missing__inner">
          <Icon name="videoOff" size={32} />
          <p className="media-missing__title">Support de démonstration non fourni</p>
          <p className="media-missing__text">
            La vidéo du professeur sera intégrée ici. Aucun lecteur n’est simulé.
          </p>
        </div>
      </figure>
    );
  }
  return (
    <span className="badge badge--neutral">
      <Icon name="info" />
      Support de démonstration non fourni
    </span>
  );
}
