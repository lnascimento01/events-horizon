import { Link } from 'react-router-dom';
import { BrandMark } from './BrandMark';
import { formatCountdown } from '../lib/format';

export function HeroBanner({ event }) {
    if (!event) {
        return (
            <section className="hero-banner hero-banner--spotlight hero-banner--empty">
                <div className="hero-banner__copy">
                    <p className="eyebrow">Proximo grande momento</p>
                    <BrandMark className="hero-banner__brand" showText={false} size="lg" variant="icon" />
                    <h2>Seu proximo evento ainda esta fora do mapa</h2>
                    <p>
                        Crie o primeiro evento para liberar o painel de gestao, os links de convite
                        e a lista viva de convidados.
                    </p>
                    <div className="hero-banner__chips">
                        <span>Convites individuais por WhatsApp</span>
                        <span>Lista viva de convidados</span>
                        <span>Pensado para backstage e celular</span>
                    </div>
                    <div className="hero-banner__actions">
                        <Link className="button button--primary" to="/eventos/novo">
                            Criar primeiro evento
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section
            className="hero-banner hero-banner--spotlight"
            style={
                event.invite_image_url
                    ? {
                          backgroundImage: `linear-gradient(120deg, rgba(15, 11, 26, 0.92), rgba(33, 25, 55, 0.62)), url(${event.invite_image_url})`,
                      }
                    : undefined
            }
        >
            <div className="hero-banner__copy">
                <p className="eyebrow">Proximo grande evento</p>
                <BrandMark className="hero-banner__brand hero-banner__brand--floating" showText={false} size="md" variant="icon" />
                <div className="hero-banner__status">
                    <strong>{formatCountdown(event.starts_at)}</strong>
                    <span>{event.starts_at_formatted}</span>
                </div>
                <h2>{event.name}</h2>
                <div className="hero-banner__chips">
                    <span>{event.event_type_label}</span>
                    <span>{event.starts_at_formatted}</span>
                    <span>{event.invitations_count ?? 0} convites abertos</span>
                </div>
                <div className="hero-banner__story-grid">
                    <article>
                        <span>Base</span>
                        <strong>{event.invitations_count ?? 0}</strong>
                        <small>convidados prontos para receber o link</small>
                    </article>
                    <article>
                        <span>Lista viva</span>
                        <strong>{event.guest_entries_count ?? 0}</strong>
                        <small>nomes confirmados em tempo real</small>
                    </article>
                    <article>
                        <span>Momento</span>
                        <strong>{event.organizer_phone}</strong>
                        <small>contato principal do organizador</small>
                    </article>
                </div>
                <div className="hero-banner__actions">
                    <Link className="button button--primary" to={`/eventos/${event.id}/gestao`}>
                        Abrir centro de comando
                    </Link>
                    <Link className="button button--ghost" to={`/eventos/${event.id}/editar`}>
                        Ajustar evento
                    </Link>
                </div>
            </div>
            {event.invite_image_url ? (
                <div className="hero-banner__poster">
                    <img alt={event.name} src={event.invite_image_url} />
                </div>
            ) : null}
        </section>
    );
}
