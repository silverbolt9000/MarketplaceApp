// --- Máscaras ---
export const formatCNPJ = (value: string) => {
    return value
        .replace(/\D/g, '')
        .replace(/^(\d{2})(\d)/, '$1.$2')
        .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d)/, '.$1/$2')
        .replace(/(\d{4})(\d)/, '$1-$2')
        .slice(0, 18);
};

export const formatPhone = (value: string) => {
    return value
        .replace(/\D/g, '')
        .replace(/^(\d{2})(\d)/g, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2')
        .slice(0, 15);
};

export const formatCEP = (value: string) => {
    return value
        .replace(/\D/g, '')
        .replace(/(\d{5})(\d)/, '$1-$2')
        .slice(0, 9);
};

// data dd-mm-YYYY
// Exemplo: 31-12-2023
export const formatExpiryDate = (value: string) => {
    return value
        .replace(/\D/g, '')
        .replace(/(\d{2})(\d{2})(\d{4})/, '$1-$2-$3')
        .slice(0, 10);
}

// padrão registro MAPA
export const formatMAPA = (value: string) => {
    return value
        .replace(/\D/g, '')
        .replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3/$4')
        .slice(0, 14);
};

//padrão de BRL
export const formatCurrency = (value: string) => {
    return value
        .replace(/\D/g, '')
        .replace(/(\d)(\d{2})$/, '$1,$2')
        .replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.')
        .slice(0, 15); // Limita a 15 caracteres
};

/** Número no formato do WhatsApp (DDI 55 + DDD + número), só dígitos. */
export const whatsappNumber = (value: string) => {
    const d = (value || '').replace(/\D/g, '');
    return d.length > 11 ? d : `55${d}`;
};
