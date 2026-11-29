
export interface AlertModel {
    _id: string;
    deviceId: string;
    type: string;
    metric?: string;
    value?: number;
    threshold?: number;
    severity: 'info' | 'warning' | 'critical';
    message: string;
    read?: boolean;
    farmId?: string;
    resolvedAt?: string;
    resolved: boolean;
    createdAt: string;
}
