export interface DeviceLocation {
    lat: number;
    lon: number;
    description?: string;
}

export interface Device {
    _id: string;
    deviceId: string;
    name: string;
    type: 'solo' | 'clima' | 'irrigação' | 'colheita' | string;
    status: 'online' | 'offline';
    location?: DeviceLocation;
    farmId?: string;
    lastSeenAt?: string;
    apiKey?: string; // só vem na criação
    createdAt?: string;
    updatedAt?: string;
}
