import { getToken, TOKEN_ID } from "@/lib/queries/token";

// Swagger UI served by the API itself; falls back to the current origin before login.
export const getDocsUrl = () => `${getToken(TOKEN_ID.API_URL) || ""}/docs`;
