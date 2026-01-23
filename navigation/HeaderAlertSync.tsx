import { useEffect } from 'react';
import { useAlerts } from '../hooks/useAlerts';
import { useHeader } from '../context/HeaderContext';

export default function HeaderAlertSync() {
    const { alertCount } = useAlerts();
    const { setAlertsCount } = useHeader();

    useEffect(() => {
        setAlertsCount(alertCount);
    }, [alertCount]);

    return null;
}
