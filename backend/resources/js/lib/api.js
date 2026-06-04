export const api = window.axios;

export async function ensureCsrfCookie() {
    await api.get('/sanctum/csrf-cookie');
}

export function getErrorMessage(error, fallback = 'Algo deu errado.') {
    return (
        error?.response?.data?.message ??
        error?.response?.data?.errors?.[Object.keys(error?.response?.data?.errors ?? {})[0]]?.[0] ??
        error?.message ??
        fallback
    );
}
