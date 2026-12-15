export const CHANNEL_PROFILES = {
    revenda: {
        label: 'Revenda',
        icon: 'bx-store-alt',
        description: 'Revendedores são vendedores de produtos disponíveis na Plataforma (diretamente).',
        people: ['Física', 'Jurídica'],
        products: ['Plataforma', 'Sistema ADM.'],
    },
    parceiro: {
        label: 'Parceiro',
        icon: 'bx-user',
        description: 'Acompanhe os clientes vinculados ao seu perfil de parceiro.',
    },
    integrador: {
        label: 'Integrador',
        icon: 'bx-link',
        description: 'Acompanhe os clientes que utilizam as integrações vinculadas ao seu perfil.',
    },
    contador: {
        label: 'Contador',
        icon: 'bx-calculator',
        description: 'Acompanhe os clientes e informações financeiras vinculados ao seu perfil.',
    },
    consultor: {
        label: 'Consultor',
        icon: 'bx-message-rounded',
        description: 'Acompanhe e oriente os clientes vinculados ao seu perfil de consultoria.',
    },
};

export const CHANNEL_SECTIONS = [
    { key: 'monitor', label: 'Monitor', icon: 'bx-line-chart' },
    { key: 'lista', label: 'Lista', icon: 'bx-list-ul' },
    { key: 'sistemas', label: 'Sistemas', icon: 'bx-devices' },
    { key: 'pessoas', label: 'Pessoas', icon: 'bx-group' },
    { key: 'financeiro', label: 'Financeiro', icon: 'bx-wallet' },
    { key: 'administrar', label: 'Administrar', icon: 'bx-cog' },
];

const CHANNEL_ALIASES = {
    revenda: ['revenda', 'revendas', 'revendedor', 'revendedores', 'reseller', 'resellers'],
    parceiro: ['parceiro', 'parceiros', 'partner', 'partners'],
    integrador: ['integrador', 'integradores', 'integrator', 'integrators'],
    contador: ['contador', 'contadores', 'accountant', 'accountants'],
    consultor: ['consultor', 'consultores', 'consultant', 'consultants'],
};

export function getChannelTypeFromDescription(description = '') {
    const normalizedDescription = description
        .trim()
        .toLocaleLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    return Object.entries(CHANNEL_ALIASES).find(([, aliases]) => (
        aliases.includes(normalizedDescription)
    ))?.[0] || null;
}
