export function formatEventDate(date, time) {
    if (!date) {
        return 'Data a definir';
    }

    const parsed = new Date(`${date}T${time || '00:00'}`);
    const base = new Intl.DateTimeFormat('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    }).format(parsed);

    return time ? `${base} as ${time}` : base;
}

export function formatCountdown(isoDate) {
    if (!isoDate) {
        return 'Sem horario definido';
    }

    const diff = new Date(isoDate).getTime() - Date.now();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

    if (days < 0) {
        return 'Ja aconteceu';
    }

    if (days === 0) {
        return 'Hoje';
    }

    return `${days} dias restantes`;
}

export function copyToClipboard(value) {
    return navigator.clipboard.writeText(value);
}

export function formatRelativeTime(value) {
    if (!value) {
        return 'agora mesmo';
    }

    const diff = new Date(value).getTime() - Date.now();
    const minutes = Math.round(diff / (1000 * 60));
    const hours = Math.round(diff / (1000 * 60 * 60));
    const days = Math.round(diff / (1000 * 60 * 60 * 24));
    const formatter = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });

    if (Math.abs(minutes) < 60) {
        return formatter.format(minutes, 'minute');
    }

    if (Math.abs(hours) < 24) {
        return formatter.format(hours, 'hour');
    }

    return formatter.format(days, 'day');
}

export function truncateText(value, maxLength = 220) {
    if (!value || value.length <= maxLength) {
        return value;
    }

    return `${value.slice(0, maxLength).trimEnd()}...`;
}
