import { startTransition, useDeferredValue, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../lib/api';
import { copyToClipboard, formatCountdown, formatRelativeTime, truncateText } from '../lib/format';
import { maskBrazilPhone } from '../lib/phone';

export function EventManagePage() {
    const { user } = useAuth();
    const { eventId } = useParams();
    const [payload, setPayload] = useState(null);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [search, setSearch] = useState('');
    const [guestForm, setGuestForm] = useState({ guest_name: '', guest_phone: '' });
    const [submitting, setSubmitting] = useState(false);
    const deferredSearch = useDeferredValue(search);

    useEffect(() => {
        let active = true;

        api
            .get(`/api/events/${eventId}/manage`)
            .then(({ data }) => {
                if (active) {
                    setPayload(data);
                }
            })
            .catch((error) => {
                if (active) {
                    setMessage(getErrorMessage(error, 'Nao foi possivel carregar a gestao do evento.'));
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [eventId]);

    async function handleAddInvitation(event) {
        event.preventDefault();
        setSubmitting(true);
        setMessage('');

        try {
            const { data } = await api.post(`/api/events/${eventId}/invitations`, guestForm);

            startTransition(() => {
                setPayload((current) => ({
                    ...current,
                    event: {
                        ...current.event,
                        invitations: [data.invitation, ...(current.event.invitations ?? [])],
                        invitations_count: (current.event.invitations_count ?? 0) + 1,
                    },
                    stats: {
                        ...current.stats,
                        invitees: (current.stats?.invitees ?? 0) + 1,
                    },
                }));
            });

            setGuestForm({ guest_name: '', guest_phone: '' });
        } catch (error) {
            setMessage(getErrorMessage(error, 'Nao foi possivel adicionar o convidado.'));
        } finally {
            setSubmitting(false);
        }
    }

    async function handleRemoveInvitation(invitationId) {
        if (!window.confirm('Remover este convidado-base e toda a lista enviada por ele?')) {
            return;
        }

        try {
            await api.delete(`/api/invitations/${invitationId}`);
            startTransition(() => {
                setPayload((current) => ({
                    ...current,
                    event: {
                        ...current.event,
                        invitations: current.event.invitations.filter((invitation) => invitation.id !== invitationId),
                        invitations_count: Math.max((current.event.invitations_count ?? 1) - 1, 0),
                    },
                    stats: {
                        ...current.stats,
                        invitees: Math.max((current.stats?.invitees ?? 1) - 1, 0),
                    },
                }));
            });
        } catch (error) {
            setMessage(getErrorMessage(error, 'Nao foi possivel remover o convidado.'));
        }
    }

    const invitations = payload?.event?.invitations ?? [];
    const allEntries = invitations.flatMap((invitation) =>
        (invitation.entries ?? []).map((entry) => ({
            ...entry,
            invitation_name: invitation.guest_name,
        })),
    );

    const query = deferredSearch.trim().toLowerCase();
    const filteredEntries = !query
        ? allEntries
        : allEntries.filter(
              (entry) =>
                  entry.guest_name.toLowerCase().includes(query) ||
                  entry.invitation_name.toLowerCase().includes(query),
          );

    const openedCount = invitations.filter((invitation) => Boolean(invitation.last_accessed_at)).length;
    const responseRate = payload?.stats?.invitees
        ? Math.round((openedCount / payload.stats.invitees) * 100)
        : 0;

    const liveFeed = invitations
        .flatMap((invitation) => {
            const items = [];

            if (invitation.last_accessed_at) {
                items.push({
                    id: `open-${invitation.id}`,
                    icon: '👀',
                    title: `${invitation.guest_name} abriu o convite`,
                    body: 'Entrou no link individual para revisar a lista.',
                    happened_at: invitation.last_accessed_at,
                });
            }

            for (const entry of invitation.entries ?? []) {
                items.push({
                    id: `entry-${entry.id}`,
                    icon: entry.age_group === 'child' ? '🎈' : '💃',
                    title: `${invitation.guest_name} adicionou ${entry.guest_name}`,
                    body: `${entry.guest_type === 'associate' ? 'Associado' : 'Convidado'} · ${
                        entry.age_group === 'adult'
                            ? 'Adulto'
                            : `Crianca${entry.child_age ? ` (${entry.child_age})` : ''}`
                    }`,
                    happened_at: entry.created_at,
                });
            }

            return items;
        })
        .sort((left, right) => new Date(right.happened_at).getTime() - new Date(left.happened_at).getTime())
        .slice(0, 8);

    const storyStats = payload
        ? [
              {
                  icon: '🎟',
                  title: 'Convites',
                  value: payload.stats.invitees,
                  subtitle: `${payload.stats.invitees === 1 ? '1 enviado' : `${payload.stats.invitees} enviados`}`,
              },
              {
                  icon: '💃',
                  title: 'Confirmados',
                  value: payload.stats.confirmed_names,
                  subtitle:
                      payload.stats.confirmed_names === 1
                          ? '1 nome na lista'
                          : `${payload.stats.confirmed_names} nomes na lista`,
              },
              {
                  icon: '🎈',
                  title: 'Criancas',
                  value: payload.stats.children,
                  subtitle:
                      payload.stats.children === 1
                          ? '1 pequeno convidado'
                          : `${payload.stats.children} pequenos convidados`,
              },
              {
                  icon: '🔥',
                  title: 'Movimento',
                  value: `${responseRate}%`,
                  subtitle:
                      openedCount === 1
                          ? '1 convite ja foi aberto'
                          : `${openedCount} convites ja foram abertos`,
              },
          ]
        : [];

    return (
        <AppShell
            action={
                <Link className="button button--ghost" to={`/eventos/${eventId}/editar`}>
                    Editar evento
                </Link>
            }
            eyebrow="Centro de comando"
            title={payload?.event?.name ?? 'Gerenciando convidados'}
            user={user}
        >
            {message ? <div className="flash flash--error">{message}</div> : null}
            {loading ? <div className="panel-empty">Carregando engenharia do backstage...</div> : null}

            {payload ? (
                <>
                    <section
                        className="event-command-hero"
                        style={
                            payload.event.invite_image_url
                                ? {
                                      backgroundImage: `linear-gradient(120deg, rgba(15, 11, 26, 0.9), rgba(33, 25, 55, 0.55)), url(${payload.event.invite_image_url})`,
                                  }
                                : undefined
                        }
                    >
                        <div className="event-command-hero__content">
                            <p className="eyebrow">🎪 {payload.event.event_type_label}</p>
                            <h2>{payload.event.name}</h2>
                            <div className="event-command-hero__headline">
                                <strong>{formatCountdown(payload.event.starts_at)}</strong>
                                <span>{payload.event.starts_at_formatted}</span>
                            </div>
                            <div className="event-command-hero__chips">
                                <span>{payload.stats.confirmed_names} convidados confirmados</span>
                                <span>{responseRate}% de engajamento</span>
                                <span>{payload.event.organizer_phone}</span>
                            </div>
                        </div>

                        {payload.event.invite_image_url ? (
                            <div className="event-command-hero__poster">
                                <img alt={payload.event.name} src={payload.event.invite_image_url} />
                            </div>
                        ) : null}
                    </section>

                    <section className="story-stats-grid">
                        {storyStats.map((stat) => (
                            <article className="story-stat-card" key={stat.title}>
                                <span className="story-stat-card__icon">{stat.icon}</span>
                                <div>
                                    <p>{stat.title}</p>
                                    <strong>{stat.value}</strong>
                                    <small>{stat.subtitle}</small>
                                </div>
                            </article>
                        ))}
                    </section>

                    <section className="management-mosaic">
                        <form className="glass-panel quick-invite-panel" onSubmit={handleAddInvitation}>
                            <div className="section-heading">
                                <div>
                                    <p className="eyebrow">Novo convidado</p>
                                    <h2>Adicione e dispare o link</h2>
                                </div>
                            </div>

                            <div className="quick-invite-form">
                                <label className="field">
                                    <span>Nome</span>
                                    <input
                                        onChange={(event) =>
                                            setGuestForm((current) => ({ ...current, guest_name: event.target.value }))
                                        }
                                        placeholder="Nome do convidado-base"
                                        required
                                        value={guestForm.guest_name}
                                    />
                                </label>

                                <label className="field">
                                    <span>WhatsApp</span>
                                    <input
                                        onChange={(event) =>
                                            setGuestForm((current) => ({
                                                ...current,
                                                guest_phone: maskBrazilPhone(event.target.value),
                                            }))
                                        }
                                        placeholder="(11) 99999-9999"
                                        required
                                        value={guestForm.guest_phone}
                                    />
                                </label>

                                <button className="button button--primary quick-invite-form__submit" disabled={submitting} type="submit">
                                    {submitting ? 'Criando...' : '＋'}
                                </button>
                            </div>
                        </form>

                        <section className="glass-panel live-feed-panel">
                            <div className="section-heading">
                                <div>
                                    <p className="eyebrow">Feed ao vivo</p>
                                    <h2>O evento esta respirando</h2>
                                </div>
                            </div>

                            {liveFeed.length === 0 ? (
                                <EmptyState
                                    description="Envie os primeiros convites e acompanhe as respostas em tempo real."
                                    eyebrow="Feed ao vivo"
                                    title="Os convidados ainda nao comecaram a confirmar."
                                />
                            ) : (
                                <div className="live-feed-list">
                                    {liveFeed.map((item) => (
                                        <article className="live-feed-item" key={item.id}>
                                            <span className="live-feed-item__icon">{item.icon}</span>
                                            <div>
                                                <strong>{item.title}</strong>
                                                <p>{item.body}</p>
                                            </div>
                                            <small>{formatRelativeTime(item.happened_at)}</small>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="glass-panel whatsapp-panel">
                            <div className="section-heading">
                                <div>
                                    <p className="eyebrow">Links prontos para WhatsApp</p>
                                    <h2>Texto + arte do evento em um pacote so</h2>
                                </div>
                            </div>

                            {invitations.length === 0 ? (
                                <EmptyState
                                    description="Assim que voce adicionar o primeiro nome, o link e o texto completo aparecem aqui."
                                    eyebrow="Links prontos"
                                    title="Nenhum convidado-base foi criado ainda."
                                />
                            ) : (
                                <div className="invitation-list invitation-list--rich">
                                    {invitations.map((invitation) => (
                                        <article className="share-card" key={invitation.id}>
                                            {invitation.event_image_url ? (
                                                <img alt={payload.event.name} className="share-card__poster" src={invitation.event_image_url} />
                                            ) : null}

                                            <div className="share-card__content">
                                                <div className="share-card__header">
                                                    <div>
                                                        <h3>{invitation.guest_name}</h3>
                                                        <p>{invitation.guest_phone}</p>
                                                    </div>
                                                    <small>
                                                        {invitation.entries_count ?? 0}{' '}
                                                        {(invitation.entries_count ?? 0) === 1 ? 'nome enviado' : 'nomes enviados'}
                                                    </small>
                                                </div>

                                                <pre className="share-card__message">
                                                    {truncateText(invitation.whatsapp_text, 420)}
                                                </pre>

                                                <div className="share-card__actions">
                                                    <button
                                                        className="button button--ghost"
                                                        onClick={() => copyToClipboard(invitation.whatsapp_text)}
                                                        type="button"
                                                    >
                                                        Copiar texto
                                                    </button>
                                                    <button
                                                        className="button button--ghost"
                                                        onClick={() => copyToClipboard(invitation.invite_url)}
                                                        type="button"
                                                    >
                                                        Copiar link
                                                    </button>
                                                    <a
                                                        className="button button--primary"
                                                        href={invitation.whatsapp_url}
                                                        rel="noreferrer"
                                                        target="_blank"
                                                    >
                                                        Enviar para WhatsApp
                                                    </a>
                                                    <button
                                                        className="button button--ghost"
                                                        onClick={() => handleRemoveInvitation(invitation.id)}
                                                        type="button"
                                                    >
                                                        Remover
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    </section>

                    <section className="glass-panel">
                        <div className="section-heading">
                            <div>
                                <p className="eyebrow">Nomes confirmados</p>
                                <h2>Comunidade em movimento</h2>
                            </div>
                            <label className="search-field">
                                <input
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Buscar por nome ou responsavel"
                                    value={search}
                                />
                            </label>
                        </div>

                        <div className="guest-list-grid">
                            {filteredEntries.map((entry) => (
                                <article className="guest-pill-card" key={entry.id}>
                                    <span>{entry.invitation_name}</span>
                                    <strong>{entry.guest_name}</strong>
                                    <p>
                                        {entry.guest_type === 'associate' ? 'Associado' : 'Convidado'} ·{' '}
                                        {entry.age_group === 'adult'
                                            ? 'Adulto'
                                            : `Crianca${entry.child_age ? ` (${entry.child_age})` : ''}`}
                                    </p>
                                </article>
                            ))}

                            {filteredEntries.length === 0 ? (
                                <EmptyState
                                    description="Envie os primeiros convites e acompanhe as respostas em tempo real."
                                    eyebrow="Comunidade"
                                    title="Os convidados ainda nao comecaram a confirmar."
                                />
                            ) : null}
                        </div>
                    </section>
                </>
            ) : null}
        </AppShell>
    );
}
