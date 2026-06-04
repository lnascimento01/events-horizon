import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';

export function AuthPage() {
    const { authenticated, login, register, getErrorMessage } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mode, setMode] = useState('login');
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState('');
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    useEffect(() => {
        setMessage('');
    }, [mode]);

    if (authenticated) {
        return <Navigate to="/" replace />;
    }

    const redirectTo = location.state?.from || '/';

    async function handleSubmit(event) {
        event.preventDefault();
        setSubmitting(true);
        setMessage('');

        try {
            if (mode === 'login') {
                await login({
                    email: form.email,
                    password: form.password,
                });
            } else {
                await register(form);
            }

            navigate(redirectTo, { replace: true });
        } catch (error) {
            setMessage(getErrorMessage(error, 'Nao foi possivel autenticar.'));
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="auth-layout">
            <section className="auth-showcase">
                <div className="auth-showcase__spotlight">
                    <BrandMark className="auth-showcase__brand" showText={false} size="xl" variant="icon" />
                    <p className="eyebrow">Festival-grade operations</p>
                    <h1>Organize convites como se o evento ja estivesse pulsando.</h1>
                    <p>
                        EventHorizon coloca criacao, gestao de links e resposta dos convidados
                        no mesmo fluxo visual, leve e pronto para celular.
                    </p>
                    <div className="auth-showcase__pulse">
                        <strong>Do cadastro ao WhatsApp em um unico ritmo</strong>
                        <span>feito para quem esta no backstage, na montagem ou no meio da festa.</span>
                    </div>
                </div>

                <div className="auth-story-grid">
                    <article className="story-stat-card">
                        <div>
                            <p>Convites</p>
                            <strong>Links individuais</strong>
                            <small>cada convidado recebe seu proprio acesso para montar a lista.</small>
                        </div>
                    </article>
                    <article className="story-stat-card">
                        <div>
                            <p>Lista viva</p>
                            <strong>Atualizacao em tempo real</strong>
                            <small>acompanhe nomes, criancas e associados sem recarregar planilhas.</small>
                        </div>
                    </article>
                    <article className="story-stat-card">
                        <div>
                            <p>Seguranca</p>
                            <strong>Sanctum no comando</strong>
                            <small>autenticacao moderna para um painel rapido e confiavel.</small>
                        </div>
                    </article>
                </div>

                <div className="auth-showcase__marquee">
                    <span>mobile first</span>
                    <span>backstage ready</span>
                    <span>lista viva</span>
                    <span>convites premium</span>
                </div>
            </section>

            <section className="auth-card">
                <div className="auth-card__header">
                    <BrandMark size="sm" subtitle="" variant="full" />
                    <p className="eyebrow">{mode === 'login' ? 'Seu acesso' : 'Novo acesso'}</p>
                    <h2>{mode === 'login' ? 'Entre no centro de comando' : 'Crie a cabine principal da sua operacao'}</h2>
                </div>

                <div className="auth-tabs">
                    <button
                        className={mode === 'login' ? 'is-active' : ''}
                        onClick={() => setMode('login')}
                        type="button"
                    >
                        Entrar
                    </button>
                    <button
                        className={mode === 'register' ? 'is-active' : ''}
                        onClick={() => setMode('register')}
                        type="button"
                    >
                        Criar conta
                    </button>
                </div>

                <form className="stack-form" onSubmit={handleSubmit}>
                    {mode === 'register' ? (
                        <label className="field">
                            <span>Seu nome</span>
                            <input
                                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                                placeholder="Nome de palco do organizador"
                                required
                                value={form.name}
                            />
                        </label>
                    ) : null}

                    <label className="field">
                        <span>E-mail</span>
                        <input
                            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                            placeholder="voce@evento.com"
                            required
                            type="email"
                            value={form.email}
                        />
                    </label>

                    <label className="field">
                        <span>Senha</span>
                        <input
                            onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                            placeholder="Minimo de 8 caracteres"
                            required
                            type="password"
                            value={form.password}
                        />
                    </label>

                    {mode === 'register' ? (
                        <label className="field">
                            <span>Confirmar senha</span>
                            <input
                                onChange={(event) =>
                                    setForm((current) => ({
                                        ...current,
                                        password_confirmation: event.target.value,
                                    }))
                                }
                                required
                                type="password"
                                value={form.password_confirmation}
                            />
                        </label>
                    ) : null}

                    {message ? <div className="flash flash--error">{message}</div> : null}

                    <button className="button button--primary button--full" disabled={submitting} type="submit">
                        {submitting ? 'Sincronizando acesso...' : mode === 'login' ? 'Entrar no painel' : 'Criar conta'}
                    </button>
                </form>

                <div className="auth-card__footer">
                    <span>{mode === 'login' ? 'Acesse seus eventos e acompanhe o movimento da lista.' : 'Seu painel nasce pronto para criar, editar e compartilhar convites.'}</span>
                </div>
            </section>
        </div>
    );
}
