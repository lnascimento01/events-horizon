import { BrandMark } from './BrandMark';

export function EmptyState({ action = null, description, eyebrow = 'EventHorizon', title, tone = 'full' }) {
    return (
        <div className="event-empty-state event-empty-state--brand">
            <BrandMark className="event-empty-state__brand" showText={false} size="lg" tone={tone} variant="icon" />
            <p className="eyebrow">{eyebrow}</p>
            <strong>{title}</strong>
            <p>{description}</p>
            {action ? <div className="event-empty-state__action">{action}</div> : null}
        </div>
    );
}
