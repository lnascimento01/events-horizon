export const api = window.axios;

export async function ensureCsrfCookie() {
    await api.get('/sanctum/csrf-cookie');
}

export function getErrorMessage(error, fallback = 'Algo deu errado.') {
    const firstField = Object.keys(error?.response?.data?.errors ?? {})[0];
    const firstFieldMessage = firstField ? error.response.data.errors[firstField]?.[0] : null;

    return (
        firstFieldMessage ??
        error?.response?.data?.message ??
        error?.message ??
        fallback
    );
}
