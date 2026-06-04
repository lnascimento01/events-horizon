import { startTransition, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { EmptyState } from '../components/EmptyState';
import { EventCard } from '../components/EventCard';
import { HeroBanner } from '../components/HeroBanner';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../lib/api';

export function DashboardPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [data, setData] = useState({ events: [], next_event: null, event_types: {} });
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        let active = true;

        api
            .get('/api/events')
            .then(({ data: payload }) => {
                if (active) {
                    setData(payload);
                }
            })
            .catch((error) => {
                if (active) {
                    setMessage(getErrorMessage(error, 'Nao foi possivel carregar os eventos.'));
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
    }, []);

    async function handleDelete(eventToDelete) {
        if (!window.confirm(`Excluir o evento "${eventToDelete.name}"?`)) {
            return;
        }

        try {
            await api.delete(`/api/events/${eventToDelete.id}`);
            startTransition(() => {
                setData((current) => ({
                    ...current,
                    events: current.events.filter((event) => event.id !== eventToDelete.id),
                    next_event:
                        current.next_event?.id === eventToDelete.id ? null : current.next_event,
                }));
            });
        } catch (error) {
            setMessage(getErrorMessage(error, 'Nao foi possivel excluir o evento.'));
        }
    }

    async function handleLogout() {
        await logout();
        navigate('/login');
    }

    const totalInvitees = data.events.reduce((sum, event) => sum + (event.invitations_count ?? 0), 0);
    const totalNames = data.events.reduce((sum, event) => sum + (event.guest_entries_count ?? 0), 0);
    const activeEvents = data.events.filter((event) => (event.guest_entries_count ?? 0) > 0).length;
    const completionRate = totalInvitees ? Math.round((totalNames / totalInvitees) * 100) : 0;
    const dashboardStats = [
        {
            title: 'Palcos ativos',
            value: data.events.length,
            subtitle:
                data.events.length === 1 ? '1 evento pronto para operacao' : `${data.events.length} eventos no radar`,
        },
        {
            title: 'Convites em circulacao',
            value: totalInvitees,
            subtitle:
                totalInvitees === 1 ? '1 contato pode abrir o link agora' : `${totalInvitees} contatos podem abrir o link`,
        },
        {
            title: 'Lista em movimento',
            value: totalNames,
            subtitle: totalNames === 1 ? '1 nome ja confirmado' : `${totalNames} nomes ja confirmados`,
        },
        {
            title: 'Energia atual',
            value: `${completionRate}%`,
            subtitle:
                activeEvents === 1 ? '1 evento ja recebeu respostas' : `${activeEvents} eventos ja receberam respostas`,
        },
    ];

    return (
        <AppShell
            action={
                <div className="hero-actions">
                    <button className="button button--ghost" onClick={handleLogout}>
                        Sair
                    </button>
                </div>
            }
            eyebrow="Painel central"
            title="Eventos com clima de estreia, nao de planilha"
            user={user}
        >
            <HeroBanner event={data.next_event} />

            <section className="story-stats-grid">
                {dashboardStats.map((stat) => (
                    <article className="story-stat-card" key={stat.title}>
                        <div>
                            <p>{stat.title}</p>
                            <strong>{stat.value}</strong>
                            <small>{stat.subtitle}</small>
                        </div>
                    </article>
                ))}
            </section>

            {message ? <div className="flash flash--error">{message}</div> : null}

            <section className="section-block">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">Lineup de eventos</p>
                        <h2>Todos os palcos sob controle</h2>
                    </div>
                    <button className="button button--primary" onClick={() => navigate('/eventos/novo')}>
                        Novo evento
                    </button>
                </div>

                {loading ? <div className="panel-empty">Carregando atmosfera...</div> : null}

                {!loading && data.events.length === 0 ? (
                    <EmptyState
                        description="Comece pelo nome, data e organizador. Assim que o primeiro evento nascer, o painel ganha contagem regressiva, links e lista viva."
                        eyebrow="Palco vazio"
                        title="Nenhum evento criado ainda."
                    />
                ) : null}

                <div className="event-grid">
                    {data.events.map((event) => (
                        <EventCard event={event} key={event.id} onDelete={handleDelete} />
                    ))}
                </div>
            </section>
        </AppShell>
    );
}
