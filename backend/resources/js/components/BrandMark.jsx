export function BrandMark({
    className = '',
    showText = true,
    size = 'md',
    subtitle = 'Backstage control',
    title = 'EventHorizon',
    tone = 'full',
    variant = 'full',
}) {
    const classes = ['brand-lockup', `brand-lockup--${variant}`, `brand-lockup--${size}`, `brand-lockup--${tone}`, className]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={classes}>
            <span className="brand-lockup__media">
                <img alt={title} className="brand-lockup__icon" src="/brand/eventhorizon-icon.png" />
                <span className="brand-lockup__halo" />
            </span>

            {showText ? (
                <span className="brand-lockup__copy">
                    <strong>{title}</strong>
                    {subtitle ? <small>{subtitle}</small> : null}
                </span>
            ) : null}
        </div>
    );
}
