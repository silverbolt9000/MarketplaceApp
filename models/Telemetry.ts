export interface TelemetryPayload {
    temperatura?: number;
    umidade?: number;
    temperature?: number;
    humidity?: number;
    pressure?: number;
    battery?: number;
    [key: string]: number | string | undefined;
}

export interface Telemetry {
    _id: string;
    deviceId: string;
    type: string;
    payload: TelemetryPayload;
    timestamp: string;
    createdAt?: string;
    updatedAt?: string;
}
