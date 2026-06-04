import { BrandMark } from './BrandMark';

export function LoadingScreen({ compact = false, message = 'Acendendo as luzes do backstage...' }) {
    const className = compact ? 'panel-empty panel-empty--loading' : 'screen-loader';

    return (
        <div className={className}>
            <BrandMark className="loading-brand" showText={false} size={compact ? 'md' : 'lg'} variant="icon" />
            <div className="loading-copy">
                <strong>EventHorizon</strong>
                <span>{message}</span>
            </div>
        </div>
    );
}
