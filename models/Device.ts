export interface DeviceLocation {
    lat: number;
    lon: number;
    description?: string;
}

export interface Device {
    _id: string;
    deviceId: string;
    name: string;
    type: string;
    status: 'online' | 'offline';
    location: DeviceLocation;
    createdAt?: string;
    updatedAt?: string;
}
