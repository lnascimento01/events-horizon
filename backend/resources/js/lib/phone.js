export function normalizeBrazilPhone(value) {
    const digits = String(value ?? '').replace(/\D/g, '');

    if (digits.startsWith('55') && digits.length > 11) {
        return digits.slice(2);
    }

    return digits;
}

export function maskBrazilPhone(value) {
    const digits = normalizeBrazilPhone(value).slice(0, 11);

    if (digits.length <= 2) {
        return digits;
    }

    if (digits.length <= 7) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    }

    if (digits.length <= 10) {
        return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }

    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

export function isValidBrazilPhone(value) {
    return /^\d{10,11}$/.test(normalizeBrazilPhone(value));
}
