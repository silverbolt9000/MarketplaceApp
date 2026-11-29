import { useEffect } from 'react';
import { navigationRef } from './navigationRef';
import { useHeader } from '../context/HeaderContext';

const ROUTE_CONFIG: Record<
    string,
    {
        title: string;
        showBackButton?: boolean;
        showAlerts?: boolean;
        showProfile?: boolean;
    }
> = {
    Home: {
        title: 'Início',
        showBackButton: false,
        showAlerts: true,
        showProfile: true,
    },

    ProductList: { title: 'Mercado' },
    SellProduction: { title: 'Vender produção' },
    MyListings: { title: 'Meus anúncios' },
    Notifications: { title: 'Notificações' },
    LotList: { title: 'Rastreabilidade' },
    LotDetail: { title: 'Lote' },
    DeviceRegistration: { title: 'Novo dispositivo' },
    DeviceHistory: { title: 'Histórico do sensor' },
    ProductRegistration: { title: 'Cadastro de Produto' },
    ProductDetail: { title: 'Detalhes do Produto' },

    Cart: { title: 'Carrinho de Compras' },
    Checkout: { title: 'Finalizar Pedido' },

    SupplierList: { title: 'Lista de Fornecedores' },
    SupplierDetail: { title: 'Detalhes do Fornecedor' },
    SupplierRegistration: { title: 'Cadastro de Fornecedor' },

    OrderList: { title: 'Pedidos' },
    Profile: { title: 'Minha conta' },
    OrderDetails: { title: 'Detalhes do Pedido' },

    RealTimeMonitor: { title: 'Monitoramento em Tempo Real' },
    CreditManagement: { title: 'Gestão de Crédito' },

    TrackingProductiveChain: { title: 'Rastreamento da Cadeia Produtiva' },
    CertificationProductiveChain: { title: 'Certificação da Produção' },

    PrecisionAgriculture: { title: 'Agricultura de Precisão' },

    WeatherDetails: { title: 'Detalhes da Previsão do Tempo' },
    WeatherInsights: { title: 'Sugestões da Previsão do Tempo' },

    ProductListForTrace: { title: 'Produtos para Rastreio' },

    FarmRegistration: { title: 'Minhas fazendas' },

    PlantGuardAI: { title: 'PlantGuard AI' },

    DevicesTelemetryScreen: { title: 'Lista de Dispositivos' },

    Options: { title: 'Opções' },
    AlertScreen: {
        title: 'Alertas',
        showBackButton: true,
        showAlerts: false,
        showProfile: false,
    },

};

export function syncHeaderWithRoute() {
    const route = navigationRef.getCurrentRoute();
    if (!route) return;

    return ROUTE_CONFIG[route.name] ?? { title: '' };
}

