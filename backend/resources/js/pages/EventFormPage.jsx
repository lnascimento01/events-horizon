import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { useAuth } from '../context/AuthContext';
import { api, getErrorMessage } from '../lib/api';
import { formatEventDate } from '../lib/format';
import { maskBrazilPhone } from '../lib/phone';

const EVENT_TYPE_OPTIONS = [
    { value: '', label: 'Sem categoria por enquanto' },
    { value: 'festival', label: 'Festival' },
    { value: 'show', label: 'Show' },
    { value: 'corporativo', label: 'Corporativo' },
    { value: 'casamento', label: 'Casamento' },
    { value: 'aniversario', label: 'Aniversario' },
    { value: 'beneficente', label: 'Beneficente' },
    { value: 'networking', label: 'Networking' },
    { value: 'outro', label: 'Outro' },
];
const uploadConfig = window.EventHorizonConfig?.uploads ?? {};
const EVENT_INVITE_MAX_BYTES = uploadConfig.eventInviteMaxBytes ?? 5 * 1024 * 1024;
const EVENT_INVITE_MAX_LABEL = uploadConfig.eventInviteMaxLabel ?? '5 MB';

export function EventFormPage({ mode }) {
    const { user } = useAuth();
    const { eventId } = useParams();
    const navigate = useNavigate();
    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(mode === 'edit');
    const [message, setMessage] = useState('');
    const [preview, setPreview] = useState('');
    const [form, setForm] = useState({
        name: '',
        event_type: '',
        event_type_other: '',
        organizer_phone: '',
        event_date: '',
        event_time: '',
        invite_image: null,
    });

    useEffect(() => {
        if (mode !== 'edit' || !eventId) {
            return;
        }

        let active = true;

        api
            .get(`/api/events/${eventId}`)
            .then(({ data }) => {
                if (!active) {
                    return;
                }

                setForm({
                    name: data.event.name ?? '',
                    event_type: data.event.event_type ?? '',
                    event_type_other: data.event.event_type_other ?? '',
                    organizer_phone: data.event.organizer_phone ?? '',
                    event_date: data.event.event_date ?? '',
                    event_time: data.event.event_time ?? '',
                    invite_image: null,
                });
                setPreview(data.event.invite_image_url ?? '');
            })
            .catch((error) => {
                if (active) {
                    setMessage(getErrorMessage(error, 'Nao foi possivel carregar o evento.'));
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
    }, [eventId, mode]);

    async function handleSubmit(event) {
        event.preventDefault();
        setSubmitting(true);
        setMessage('');

        if (form.invite_image && form.invite_image.size > EVENT_INVITE_MAX_BYTES) {
            setMessage(`Envie uma imagem de ate ${EVENT_INVITE_MAX_LABEL} para o convite.`);
            setSubmitting(false);
            return;
        }

        const body = new FormData();
        body.append('name', form.name);
        body.append('organizer_phone', form.organizer_phone);
        body.append('event_date', form.event_date);
        body.append('event_type', form.event_type);
        body.append('event_type_other', form.event_type_other);
        body.append('event_time', form.event_time);

        if (form.invite_image) {
            body.append('invite_image', form.invite_image);
        }

        try {
            const request =
                mode === 'edit'
                    ? api.post(`/api/events/${eventId}?_method=PUT`, body)
                    : api.post('/api/events', body);

            const { data } = await request;
            navigate(`/eventos/${data.event.id}/gestao`);
        } catch (error) {
            setMessage(getErrorMessage(error, 'Nao foi possivel salvar o evento.'));
        } finally {
            setSubmitting(false);
        }
    }

    const selectedType =
        EVENT_TYPE_OPTIONS.find((option) => option.value === form.event_type)?.label ||
        form.event_type_other ||
        'Sem categoria por enquanto';
    const previewDate = formatEventDate(form.event_date, form.event_time);
    const previewName = form.name || 'Seu proximo grande evento';

    return (
        <AppShell
            eyebrow={mode === 'edit' ? 'Refinar evento' : 'Criar evento'}
            title={mode === 'edit' ? 'Ajuste o palco antes do publico chegar' : 'Monte um novo evento'}
            user={user}
        >
            <section
                className="event-command-hero event-command-hero--composer"
                style={
                    preview
                        ? {
                              backgroundImage: `linear-gradient(120deg, rgba(15, 11, 26, 0.92), rgba(33, 25, 55, 0.6)), url(${preview})`,
                          }
                        : undefined
                }
            >
                <div className="event-command-hero__content">
                    <p className="eyebrow">{mode === 'edit' ? 'Edicao em curso' : 'Nova estreia'}</p>
                    <h2>{previewName}</h2>
                    <div className="event-command-hero__headline">
                        <strong>{previewDate}</strong>
                        <span>
                            {form.organizer_phone
                                ? `Contato principal: ${form.organizer_phone}`
                                : 'Adicione o contato do organizador para liberar os convites.'}
                        </span>
                    </div>
                    <div className="event-command-hero__chips">
                        <span>{selectedType}</span>
                        <span>{form.event_time ? `Portas abrem as ${form.event_time}` : 'Horario opcional'}</span>
                        <span>{preview ? 'Arte pronta para circular' : 'Convite visual opcional'}</span>
                    </div>
                </div>

                <div className="event-command-hero__poster event-command-hero__poster--floating">
                    {preview ? <img alt="Preview do convite" src={preview} /> : <div className="poster-placeholder" />}
                </div>
            </section>

            <section className="editor-layout">
                <form className="poster-form poster-form--editorial" onSubmit={handleSubmit}>
                    <div className="section-heading">
                        <div>
                            <p className="eyebrow">Cadastro do evento</p>
                            <h2>O essencial primeiro, com cara de estreia</h2>
                        </div>
                    </div>

                    {loading ? <div className="panel-empty">Buscando dados do evento...</div> : null}

                    <div className="form-grid">
                        <label className="field field--wide">
                            <span>Nome do evento</span>
                            <input
                                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                                placeholder="Sunset Members Night"
                                required
                                value={form.name}
                            />
                        </label>

                        <label className="field">
                            <span>Tipo do evento</span>
                            <select
                                onChange={(event) =>
                                    setForm((current) => ({
                                        ...current,
                                        event_type: event.target.value,
                                        event_type_other: event.target.value === 'outro' ? current.event_type_other : '',
                                    }))
                                }
                                value={form.event_type}
                            >
                                {EVENT_TYPE_OPTIONS.map((option) => (
                                    <option key={option.value || 'empty'} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </label>

                        {form.event_type === 'outro' ? (
                            <label className="field">
                                <span>Descreva o tipo</span>
                                <input
                                    onChange={(event) =>
                                        setForm((current) => ({ ...current, event_type_other: event.target.value }))
                                    }
                                    placeholder="Experiencia exclusiva"
                                    value={form.event_type_other}
                                />
                            </label>
                        ) : null}

                        <label className="field">
                            <span>Telefone do organizador</span>
                            <input
                                onChange={(event) =>
                                    setForm((current) => ({
                                        ...current,
                                        organizer_phone: maskBrazilPhone(event.target.value),
                                    }))
                                }
                                placeholder="(11) 99999-9999"
                                required
                                value={form.organizer_phone}
                            />
                        </label>

                        <label className="field">
                            <span>Data do evento</span>
                            <input
                                onChange={(event) => setForm((current) => ({ ...current, event_date: event.target.value }))}
                                required
                                type="date"
                                value={form.event_date}
                            />
                        </label>

                        <label className="field">
                            <span>Horario do evento</span>
                            <input
                                onChange={(event) => setForm((current) => ({ ...current, event_time: event.target.value }))}
                                type="time"
                                value={form.event_time}
                            />
                        </label>

                        <label className="field field--wide">
                            <span>Convite visual</span>
                            <input
                                accept="image/*"
                                onChange={(event) => {
                                    const file = event.target.files?.[0] ?? null;

                                    if (file && file.size > EVENT_INVITE_MAX_BYTES) {
                                        event.target.value = '';
                                        setForm((current) => ({ ...current, invite_image: null }));
                                        setMessage(`Envie uma imagem de ate ${EVENT_INVITE_MAX_LABEL} para o convite.`);
                                        return;
                                    }

                                    setForm((current) => ({ ...current, invite_image: file }));
                                    setMessage('');
                                    if (file) {
                                        setPreview(URL.createObjectURL(file));
                                    }
                                }}
                                type="file"
                            />
                            <small className="field-hint">
                                Envie JPG, PNG ou similar com ate {EVENT_INVITE_MAX_LABEL}.
                            </small>
                        </label>
                    </div>

                    {message ? <div className="flash flash--error">{message}</div> : null}

                    <button className="button button--primary" disabled={submitting || loading} type="submit">
                        {submitting ? 'Salvando atmosfera...' : mode === 'edit' ? 'Atualizar evento' : 'Criar evento'}
                    </button>
                </form>

                <aside className="poster-preview poster-preview--studio">
                    <p className="eyebrow">Pre-visualizacao</p>
                    <div className="poster-preview__card">
                        {preview ? <img alt="Preview do convite" src={preview} /> : <div className="poster-placeholder" />}
                        <div className="poster-preview__copy">
                            <span>{selectedType}</span>
                            <h3>{previewName}</h3>
                            <p>{previewDate}</p>
                        </div>
                    </div>

                    <div className="poster-preview__stack">
                        <article className="glass-panel poster-side-note">
                            <p className="eyebrow">Fluxo liberado</p>
                            <h3>Depois de salvar, o evento ja nasce com centro de comando.</h3>
                            <p>
                                Voce podera adicionar convidados-base, compartilhar o texto pronto no WhatsApp
                                e acompanhar a lista viva em tempo real.
                            </p>
                        </article>

                        <article className="glass-panel poster-side-note">
                            <p className="eyebrow">Arte flexivel</p>
                            <h3>O convite pode entrar agora ou depois.</h3>
                            <p>
                                Tipo, horario e imagem sao opcionais. Na edicao, voce pode trocar a arte sem
                                recriar o evento.
                            </p>
                        </article>
                    </div>
                </aside>
            </section>
        </AppShell>
    );
}
