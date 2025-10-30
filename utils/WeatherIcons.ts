// utils/weatherIcons.ts
export const weatherIcons: Record<string, any> = {
    clear_day: require('../assets/icons/conditions/clear_day.png'),
    clear_night: require('../assets/icons/conditions/clear_night.png'),
    rain: require('../assets/icons/conditions/rain.png'),
    storm: require('../assets/icons/conditions/storm.png'),
    cloud: require('../assets/icons/conditions/cloud.png'),
    fog: require('../assets/icons/conditions/fog.png'),
    snow: require('../assets/icons/conditions/snow.png'),
    cloudly_day: require('../assets/icons/conditions/cloudly_day.png'),
    cloudly_night: require('../assets/icons/conditions/cloudly_night.png'),
    none_day: require('../assets/icons/conditions/none_day.png'),
    none_night: require('../assets/icons/conditions/none_night.png'),
};

// Fallback (caso o slug não exista)
export const getWeatherIcon = (conditionSlug: string) => {
    const icon = weatherIcons[conditionSlug];

    if (icon) {
        return icon;
    }

    console.warn(`Ícone não encontrado para: ${conditionSlug}, usando fallback`);
    return weatherIcons['cloudly_day'] || weatherIcons['clear_day'];
};

export default getWeatherIcon;