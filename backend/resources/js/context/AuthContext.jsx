import { createContext, useContext, useEffect, useState } from 'react';
import { api, ensureCsrfCookie, getErrorMessage } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        api
            .get('/api/auth/me')
            .then(({ data }) => {
                if (active) {
                    setUser(data.user);
                }
            })
            .catch(() => {
                if (active) {
                    setUser(null);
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
    }, []);

    const value = {
        user,
        loading,
        authenticated: Boolean(user),
        async login(payload) {
            await ensureCsrfCookie();
            const { data } = await api.post('/api/auth/login', payload);
            setUser(data.user);
            return data;
        },
        async register(payload) {
            await ensureCsrfCookie();
            const { data } = await api.post('/api/auth/register', payload);
            setUser(data.user);
            return data;
        },
        async logout() {
            await ensureCsrfCookie();
            await api.post('/api/auth/logout');
            setUser(null);
        },
        getErrorMessage,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const value = useContext(AuthContext);

    if (!value) {
        throw new Error('useAuth must be used inside AuthProvider');
    }

    return value;
}
