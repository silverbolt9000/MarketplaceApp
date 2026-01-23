export interface TelemetryPayload {
    temperature?: number;
    humidity?: number;
    pressure?: number;
    battery?: number;
    [key: string]: number | undefined;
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
