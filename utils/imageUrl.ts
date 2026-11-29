import { SERVER_URL } from '../config/env';

/**
 * Fotos enviadas pelo app ficam no servidor com caminho relativo (/uploads/...).
 * Esta função monta o endereço completo; URLs externas (https://...) passam direto.
 */
export const resolveImageUrl = (url?: string | null): string | undefined => {
    if (!url) return undefined;
    if (url.startsWith('/uploads/')) return `${SERVER_URL}${url}`;
    return url;
};

export const isLocalFile = (uri?: string | null) => !!uri && /^(file|content|ph):/.test(uri);
