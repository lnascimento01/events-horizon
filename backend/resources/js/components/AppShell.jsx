import { Link, NavLink } from 'react-router-dom';
import { BrandMark } from './BrandMark';

export function AppShell({ user, title, eyebrow, action, children }) {
    return (
        <div className="app-shell">
            <header className="topbar">
                <Link className="brand-mark" to="/">
                    <BrandMark size="sm" subtitle="Festival control room" variant="full" />
                </Link>

                <nav className="topbar__nav">
                    <NavLink to="/">Painel</NavLink>
                    <NavLink to="/eventos/novo">Criar evento</NavLink>
                </nav>

                <div className="topbar__user">
                    <span>{user?.name}</span>
                    <small>{user?.email}</small>
                </div>
            </header>

            <section className="page-hero">
                <div>
                    <p className="eyebrow">{eyebrow}</p>
                    <h1>{title}</h1>
                </div>
                {action ? <div className="page-hero__action">{action}</div> : null}
            </section>

            <main className="page-body">{children}</main>
        </div>
    );
}
