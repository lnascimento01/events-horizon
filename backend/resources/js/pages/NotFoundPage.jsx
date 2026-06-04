import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';

export function NotFoundPage() {
    return (
        <div className="status-page">
            <div className="status-page__card">
                <BrandMark className="status-page__brand" showText={false} size="xl" variant="icon" />
                <p className="eyebrow">Rota fora do lineup</p>
                <h1>Essa pagina saiu do mapa do festival.</h1>
                <p>
                    O endereco que voce tentou abrir nao esta mais em cartaz. Volte para o painel principal
                    ou monte um novo evento a partir do backstage.
                </p>
                <div className="status-page__actions">
                    <Link className="button button--primary" to="/">
                        Voltar ao painel
                    </Link>
                    <Link className="button button--ghost" to="/eventos/novo">
                        Criar evento
                    </Link>
                </div>
            </div>
        </div>
    );
}
