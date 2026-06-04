import { startTransition, useEffect, useEffectEvent, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, getErrorMessage } from '../lib/api';
import { BrandMark } from '../components/BrandMark';
import { EmptyState } from '../components/EmptyState';
import { formatCountdown } from '../lib/format';
import { maskBrazilPhone, normalizeBrazilPhone } from '../lib/phone';
import { usePersistentState } from '../hooks/usePersistentState';

export function PublicInvitationPage() {
    const { token } = useParams();
    const [invitation, setInvitation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [identifying, setIdentifying] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [phone, setPhone] = usePersistentState(`eventhorizon:${token}:phone`, '');
    const [phoneInput, setPhoneInput] = useState(phone ? maskBrazilPhone(phone) : '');
    const [entryForm, setEntryForm] = useState({
        guest_name: '',
        guest_type: 'guest',
        age_group: 'adult',
        child_age: '',
    });

    useEffect(() => {
        let active = true;

        api
            .get(`/api/invitations/${token}`)
            .then(({ data }) => {
                if (active) {
                    setInvitation(data.invitation);
                }
            })
            .catch((error) => {
                if (active) {
                    setMessage(getErrorMessage(error, 'Convite nao encontrado.'));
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
    }, [token]);

    const identifyWithCachedPhone = useEffectEvent(async () => {
        if (!phone) {
            return;
        }

        try {
            setIdentifying(true);
            const { data } = await api.post(`/api/invitations/${token}/identify`, { phone });
            setInvitation(data.invitation);
            setPhoneInput(maskBrazilPhone(phone));
        } catch {
            setPhone('');
        } finally {
            setIdentifying(false);
        }
    });

    useEffect(() => {
        if (!loading && phone) {
            identifyWithCachedPhone();
        }
    }, [identifyWithCachedPhone, loading, phone]);

    async function handleIdentify(event) {
        event.preventDefault();
        setIdentifying(true);
        setMessage('');

        const normalized = normalizeBrazilPhone(phoneInput);

        try {
            const { data } = await api.post(`/api/invitations/${token}/identify`, {
                phone: normalized,
            });
            setInvitation(data.invitation);
            setPhone(normalized);
        } catch (error) {
            setMessage(getErrorMessage(error, 'Nao foi possivel validar o telefone.'));
        } finally {
            setIdentifying(false);
        }
    }

    async function handleAddEntry(event) {
        event.preventDefault();
        setSubmitting(true);
        setMessage('');

        try {
            const { data } = await api.post(`/api/invitations/${token}/entries`, {
                phone: normalizeBrazilPhone(phone),
                ...entryForm,
                child_age: entryForm.age_group === 'child' ? entryForm.child_age : null,
            });

            startTransition(() => {
                setInvitation((current) => ({
                    ...current,
                    entries: [data.entry, ...(current.entries ?? [])],
                }));
            });

            setEntryForm((current) => ({
                ...current,
                guest_name: '',
                child_age: '',
            }));
        } catch (error) {
            setMessage(getErrorMessage(error, 'Nao foi possivel salvar este nome.'));
        } finally {
            setSubmitting(false);
        }
    }

    async function handleRemoveEntry(entryId) {
        try {
            await api.delete(`/api/invitations/${token}/entries/${entryId}`, {
                params: { phone: normalizeBrazilPhone(phone) },
            });
            startTransition(() => {
                setInvitation((current) => ({
                    ...current,
                    entries: (current.entries ?? []).filter((entry) => entry.id !== entryId),
                }));
            });
        } catch (error) {
            setMessage(getErrorMessage(error, 'Nao foi possivel remover este nome.'));
        }
    }

    const totals = {
        names: invitation?.entries?.length ?? 0,
        children: invitation?.entries?.filter((entry) => entry.age_group === 'child').length ?? 0,
        associates: invitation?.entries?.filter((entry) => entry.guest_type === 'associate').length ?? 0,
    };

    return (
        <div className="public-layout">
            <div className="public-card public-card--invitation">
                {loading ? <div className="panel-empty">Carregando convite...</div> : null}

                {invitation ? (
                    <>
                        <section
                            className="event-command-hero public-invitation-hero"
                            style={
                                invitation.event.invite_image_url
                                    ? {
                                          backgroundImage: `linear-gradient(120deg, rgba(15, 11, 26, 0.92), rgba(33, 25, 55, 0.6)), url(${invitation.event.invite_image_url})`,
                                      }
                                    : undefined
                            }
                        >
                            <div className="event-command-hero__content">
                                <p className="eyebrow">Sua lista de convidados</p>
                                <BrandMark className="public-invitation-hero__brand" showText={false} size="md" variant="icon" />
                                <h1>{invitation.event.name}</h1>
                                <div className="event-command-hero__headline">
                                    <strong>{formatCountdown(invitation.event.starts_at)}</strong>
                                    <span>{invitation.event.starts_at_formatted}</span>
                                </div>
                                <div className="event-command-hero__chips">
                                    <span>{invitation.event.event_type_label}</span>
                                    <span>Salvamento automatico a cada nome</span>
                                    <span>Lista vinculada ao seu telefone</span>
                                </div>
                            </div>
                            {invitation.event.invite_image_url ? (
                                <div className="event-command-hero__poster">
                                    <img alt={invitation.event.name} src={invitation.event.invite_image_url} />
                                </div>
                            ) : null}
                        </section>

                        {!phone ? (
                            <section className="public-auth-shell">
                                <form className="stack-form glass-panel public-auth-panel" onSubmit={handleIdentify}>
                                    <div className="section-heading">
                                        <div>
                                            <p className="eyebrow">Identificacao rapida</p>
                                            <h2>Entre com seu telefone para continuar a lista.</h2>
                                        </div>
                                    </div>

                                    <label className="field">
                                        <span>Telefone responsavel por esta lista</span>
                                        <input
                                            onChange={(event) => setPhoneInput(maskBrazilPhone(event.target.value))}
                                            placeholder="(11) 99999-9999"
                                            required
                                            value={phoneInput}
                                        />
                                    </label>

                                    {message ? <div className="flash flash--error">{message}</div> : null}

                                    <button className="button button--primary button--full" disabled={identifying} type="submit">
                                        {identifying ? 'Validando numero...' : 'Entrar e continuar lista'}
                                    </button>
                                </form>

                                <section className="glass-panel public-auth-benefits">
                                    <div className="section-heading">
                                        <div>
                                            <p className="eyebrow">Como funciona</p>
                                            <h2>Feito para voce entrar rapido e voltar depois.</h2>
                                        </div>
                                    </div>

                                    <div className="story-stats-grid">
                                        <article className="story-stat-card">
                                            <div>
                                                <p>Memoria</p>
                                                <strong>Seu numero</strong>
                                                <small>fica salvo neste aparelho para evitar nova identificacao.</small>
                                            </div>
                                        </article>
                                        <article className="story-stat-card">
                                            <div>
                                                <p>Progresso</p>
                                                <strong>Lista viva</strong>
                                                <small>cada nome incluido ja aparece na sua lista atual.</small>
                                            </div>
                                        </article>
                                        <article className="story-stat-card">
                                            <div>
                                                <p>Mobilidade</p>
                                                <strong>Celular primeiro</strong>
                                                <small>feito para responder o convite no WhatsApp e seguir dali.</small>
                                            </div>
                                        </article>
                                    </div>
                                </section>
                            </section>
                        ) : null}

                        {phone ? (
                            <>
                                <section className="story-stats-grid">
                                    <article className="story-stat-card">
                                        <div>
                                            <p>Seu acesso</p>
                                            <strong>{maskBrazilPhone(phone)}</strong>
                                            <small>este numero controla a lista salva neste link.</small>
                                        </div>
                                    </article>
                                    <article className="story-stat-card">
                                        <div>
                                            <p>Nomes cadastrados</p>
                                            <strong>{totals.names}</strong>
                                            <small>{totals.names === 1 ? '1 pessoa na lista' : `${totals.names} pessoas na lista`}</small>
                                        </div>
                                    </article>
                                    <article className="story-stat-card">
                                        <div>
                                            <p>Associados</p>
                                            <strong>{totals.associates}</strong>
                                            <small>nomes marcados como associados.</small>
                                        </div>
                                    </article>
                                    <article className="story-stat-card">
                                        <div>
                                            <p>Criancas</p>
                                            <strong>{totals.children}</strong>
                                            <small>idades aparecem junto quando informadas.</small>
                                        </div>
                                    </article>
                                </section>

                                <section className="public-command-grid">
                                    <form className="stack-form glass-panel public-entry-panel" onSubmit={handleAddEntry}>
                                        <div className="section-heading">
                                            <div>
                                                <p className="eyebrow">Adicionar nome</p>
                                                <h2>Sua lista salva a cada inclusao.</h2>
                                            </div>
                                        </div>

                                        <label className="field">
                                            <span>Nome completo</span>
                                            <input
                                                onChange={(event) =>
                                                    setEntryForm((current) => ({ ...current, guest_name: event.target.value }))
                                                }
                                                required
                                                value={entryForm.guest_name}
                                            />
                                        </label>

                                        <div className="form-grid">
                                            <label className="field">
                                                <span>Tipo de convidado</span>
                                                <select
                                                    onChange={(event) =>
                                                        setEntryForm((current) => ({ ...current, guest_type: event.target.value }))
                                                    }
                                                    value={entryForm.guest_type}
                                                >
                                                    <option value="associate">Associado</option>
                                                    <option value="guest">Convidado</option>
                                                </select>
                                            </label>

                                            <label className="field">
                                                <span>Faixa</span>
                                                <select
                                                    onChange={(event) =>
                                                        setEntryForm((current) => ({ ...current, age_group: event.target.value }))
                                                    }
                                                    value={entryForm.age_group}
                                                >
                                                    <option value="adult">Adulto</option>
                                                    <option value="child">Crianca</option>
                                                </select>
                                            </label>
                                        </div>

                                        {entryForm.age_group === 'child' ? (
                                            <label className="field">
                                                <span>Idade da crianca</span>
                                                <input
                                                    min="0"
                                                    onChange={(event) =>
                                                        setEntryForm((current) => ({ ...current, child_age: event.target.value }))
                                                    }
                                                    required
                                                    type="number"
                                                    value={entryForm.child_age}
                                                />
                                            </label>
                                        ) : null}

                                        {message ? <div className="flash flash--error">{message}</div> : null}

                                        <button className="button button--primary" disabled={submitting} type="submit">
                                            {submitting ? 'Salvando nome...' : 'Adicionar a lista'}
                                        </button>
                                    </form>

                                    <section className="glass-panel public-list-panel">
                                        <div className="section-heading">
                                            <div>
                                                <p className="eyebrow">Sua lista atual</p>
                                                <h2>Volte quando quiser para ajustar os nomes.</h2>
                                            </div>
                                        </div>

                                        <div className="guest-list-grid">
                                            {(invitation.entries ?? []).map((entry) => (
                                                <article className="guest-pill-card guest-pill-card--interactive" key={entry.id}>
                                                    <span>{entry.guest_type === 'associate' ? 'Associado' : 'Convidado'}</span>
                                                    <strong>{entry.guest_name}</strong>
                                                    <p>
                                                        {entry.age_group === 'adult'
                                                            ? 'Adulto'
                                                            : `Crianca${entry.child_age ? ` (${entry.child_age})` : ''}`}
                                                    </p>
                                                    <button
                                                        className="button button--ghost"
                                                        onClick={() => handleRemoveEntry(entry.id)}
                                                        type="button"
                                                    >
                                                        Excluir
                                                    </button>
                                                </article>
                                            ))}

                                            {(invitation.entries ?? []).length === 0 ? (
                                                <EmptyState
                                                    description="A primeira inclusao ja fica salva automaticamente para a sua proxima visita."
                                                    eyebrow="Primeira rodada"
                                                    title="Sua lista ainda nao recebeu nomes."
                                                />
                                            ) : null}
                                        </div>
                                    </section>
                                </section>
                            </>
                        ) : null}
                    </>
                ) : null}
            </div>
        </div>
    );
}
