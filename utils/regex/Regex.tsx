
// Função para formatar o CNPJ
export const formatCNPJ = (cnpj: string) => {
    return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\/\d{4})(\d{2})$/, "$1.$2.$3$4-$5");
};

// Função para formatar o telefone
export const formatPhone = (phone: string) => {
    return phone.replace(/^(\(\d{2}\))(\d{5})(\d{4})$/, "$1 $2-$3");
};