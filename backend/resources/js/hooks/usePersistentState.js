import { useEffect, useState } from 'react';

export function usePersistentState(key, initialValue) {
    const [value, setValue] = useState(() => {
        const stored = window.localStorage.getItem(key);

        if (stored !== null) {
            try {
                return JSON.parse(stored);
            } catch {
                return stored;
            }
        }

        return typeof initialValue === 'function' ? initialValue() : initialValue;
    });

    useEffect(() => {
        if (value === null || value === undefined || value === '') {
            window.localStorage.removeItem(key);
            return;
        }

        window.localStorage.setItem(key, JSON.stringify(value));
    }, [key, value]);

    return [value, setValue];
}
