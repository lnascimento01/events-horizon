import { Link } from 'react-router-dom';
import { formatCountdown } from '../lib/format';

export function EventCard({ event, onDelete }) {
    return (
        <article className="event-card">
            <div className="event-card__glow" style={{ '--accent': event.event_type_accent }} />
            {event.invite_image_url ? (
                <div className="event-card__media">
                    <img alt={event.name} src={event.invite_image_url} />
                </div>
            ) : (
                <div className="event-card__media event-card__media--placeholder" />
            )}

            <div className="event-card__content">
                <div className="event-card__header">
                    <span className="event-pill" style={{ '--accent': event.event_type_accent }}>
                        {event.event_type_label}
                    </span>
                    <span className="event-meta">{event.starts_at_formatted}</span>
                </div>

                <h3>{event.name}</h3>
                <p className="event-card__storyline">
                    {formatCountdown(event.starts_at)} para o evento sair do papel e entrar em movimento.
                </p>
                <p className="event-card__phone">Organizador: {event.organizer_phone}</p>

                <div className="event-card__stats">
                    <div>
                        <strong>{event.invitations_count ?? 0}</strong>
                        <span>convidados-base</span>
                    </div>
                    <div>
                        <strong>{event.guest_entries_count ?? 0}</strong>
                        <span>nomes confirmados</span>
                    </div>
                </div>

                <div className="event-card__footer">
                    <div className="event-card__pulse">
                        <span>Ritmo do evento</span>
                        <strong>
                            {(event.guest_entries_count ?? 0) > 0 ? 'Lista em movimento' : 'Aguardando os primeiros nomes'}
                        </strong>
                    </div>

                    <div className="event-card__actions">
                        <Link className="button button--primary" to={`/eventos/${event.id}/gestao`}>
                            Gerir evento
                        </Link>
                        <Link className="button button--ghost" to={`/eventos/${event.id}/editar`}>
                            Editar
                        </Link>
                        <button className="button button--ghost" onClick={() => onDelete(event)}>
                            Excluir
                        </button>
                    </div>
                </div>
            </div>
        </article>
    );
}
