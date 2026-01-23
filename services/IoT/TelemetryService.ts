import api from '../middleware/api';
import { Telemetry } from '../../models/telemetry';

export const TelemetryService = {
    getLatestByDevice: async (deviceId: string): Promise<Telemetry> => {
        const response = await api.get(
            `/devices/${deviceId}/telemetry/latest`
        );
        return response.data.data;
    },

    create: async (
        deviceId: string,
        payload: Partial<Telemetry>
    ): Promise<Telemetry> => {
        const response = await api.post(
            `/devices/${deviceId}/telemetry`,
            payload
        );
        return response.data.data;
    },
};
export type { Telemetry };