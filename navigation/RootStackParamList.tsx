export type RootStackParamList = {
  Home: undefined;
  ProductDetail:
  {
    productId: string;
  };
  ProductList: { listingType?: 'input' | 'produce' } | undefined;
  SellProduction: { productId?: string } | undefined;
  MyListings: undefined;
  Notifications: undefined;
  LotList: undefined;
  LotDetail: { lotId: string };
  DeviceRegistration: undefined;
  DeviceHistory: { deviceId: string; name?: string };
  ProductRegistration: undefined;
  Cart: undefined;
  Checkout: undefined;
  SupplierDetail: {
    supplierId: string;
    supplierName?: string;
    supplierCNPJ?: string;
    supplierPhone?: string;
    supplierEmail?: string;
    supplierImage?: string;
  };
  SupplierRegistration: undefined;
  SupplierList: undefined;
  RealTimeMonitor: undefined;
  CreditManagement: undefined;
  OrderDetails: { orderId: string };
  OrderList: { initialTab?: 'mine' | 'received' } | undefined;
  Profile: undefined;
  ProductListForTrace: undefined;
  TrackingProductiveChain: { productId: string };
  CertificationProductiveChain: undefined;
  PrecisionAgriculture: undefined;
  WeatherDetails: undefined;
  WeatherInsights: { forecast: string };
  Options: undefined;
  FarmRegistration: undefined;
  PlantGuardAI: undefined;
  DevicesTelemetryScreen: undefined;
  AlertScreen: undefined;
};

