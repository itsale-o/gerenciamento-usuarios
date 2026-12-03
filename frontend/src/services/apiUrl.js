const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiUsesInsecureHttp = configuredApiUrl?.startsWith("http://");
const pageUsesHttps = typeof window !== "undefined" && window.location.protocol === "https:";

export const API_URL = import.meta.env.DEV || !configuredApiUrl || (pageUsesHttps && apiUsesInsecureHttp)
    ? "/api"
    : configuredApiUrl.replace(/\/+$/, "");
