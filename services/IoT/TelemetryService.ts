import api from '../middleware/api';
import { Telemetry } from '../../models/Telemetry';

export const TelemetryService = {
    getLatestByDevice: async (deviceId: string): Promise<Telemetry> => {
        const response = await api.get(
            `/devices/${deviceId}/telemetry/latest`
        );
        return response.data;
    },

    create: async (
        deviceId: string,
        payload: Partial<Telemetry>
    ): Promise<Telemetry> => {
        const response = await api.post(
            `/devices/${deviceId}/telemetry`,
            payload
        );
        return response.data;
    },
};
export type { Telemetry };
export const getTelemetryHistory = async (deviceId: string, from?: Date, to?: Date): Promise<Telemetry[]> => {
    const response = await api.get(`/devices/${deviceId}/telemetry`, {
        params: { from: from?.toISOString(), to: to?.toISOString() },
    });
    return response.data;
};
