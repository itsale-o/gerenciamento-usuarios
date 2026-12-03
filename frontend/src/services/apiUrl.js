const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

export const API_URL = import.meta.env.DEV || !configuredApiUrl
    ? "/api"
    : configuredApiUrl.replace(/\/+$/, "");
