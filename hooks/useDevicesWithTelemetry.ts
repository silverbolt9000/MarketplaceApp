import { useEffect, useState } from 'react';
import { Device, getDevices } from '../services/IoT/deviceService';
import { Telemetry, getLatestTelemetry } from '../services/IoT/telemetryService';

export function useDevicesWithTelemetry() {
    const [devices, setDevices] = useState<Device[]>([]);
    const [telemetry, setTelemetry] = useState<Record<string, Telemetry>>({});
    const [loading, setLoading] = useState(false);

    const fetchData = async () => {
        setLoading(true);

        const devicesData = await getDevices();
        setDevices(devicesData);

        const telemetryMap: Record<string, Telemetry> = {};

        await Promise.all(
            devicesData.map(async (device) => {
                try {
                    telemetryMap[device.deviceId] =
                        await getLatestTelemetry(device.deviceId);
                } catch {
                    // device ainda sem dados
                }
            })
        );

        setTelemetry(telemetryMap);
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    return { devices, telemetry, loading, refresh: fetchData };
}
