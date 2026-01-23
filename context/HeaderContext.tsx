import React, { createContext, useContext, useState } from 'react';

type HeaderState = {
    title: string;
    showBackButton: boolean;
    showAlerts: boolean;
    showProfile: boolean;
    alertsCount: number;
};

type HeaderContextType = {
    header: HeaderState;
    setHeader: (header: Partial<HeaderState>) => void;
    setAlertsCount: (count: number) => void;
};

const defaultHeader: HeaderState = {
    title: 'Início',
    showBackButton: false,
    showAlerts: true,
    showProfile: true,
    alertsCount: 0,
};

const HeaderContext = createContext<HeaderContextType>({
    header: defaultHeader,
    setHeader: () => { },
    setAlertsCount: () => { },
});

export function HeaderProvider({ children }: { children: React.ReactNode }) {
    const [header, setHeaderState] = useState(defaultHeader);

    function setHeader(update: Partial<HeaderState>) {
        setHeaderState(prev => ({ ...prev, ...update }));
    }

    function setAlertsCount(count: number) {
        setHeaderState(prev => ({ ...prev, alertsCount: count }));
    }

    return (
        <HeaderContext.Provider value={{ header, setHeader, setAlertsCount }}>
            {children}
        </HeaderContext.Provider>
    );
}

export function useHeader() {
    return useContext(HeaderContext);
}
