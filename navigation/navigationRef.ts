import { createNavigationContainerRef } from '@react-navigation/native';
import { RootStackParamList } from './RootStackParamList';

export const navigationRef =
    createNavigationContainerRef<RootStackParamList>();
