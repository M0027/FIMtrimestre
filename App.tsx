import React, { useState, useEffect } from 'react';
import { NavigationContainer, ParamListBase, useNavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator, StackScreenProps } from '@react-navigation/stack';
import { ActivityIndicator, View } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { COLORS } from './src/utils/formatters/constants';
import { SecureStorage } from './src/services/secureStorage';
import { SettingsProvider } from './src/context/SettingsContext';
import SettingsScreen from './src/screens/Settings/SettingsScreen';
import StatisticsScreen from './src/screens/Statistics/StatisticsScreen';

// Importar screens
import WelcomeScreen from './src/screens/Onboarding/WelcomeScreen';
import SchoolDataScreen from './src/screens/Onboarding/SchoolDataScreen';
import TermsConditionsScreen from './src/screens/Onboarding/TermsConditionsScreen';
import HomeScreen from './src/screens/Home/HomeScreen';
import GradeSheetScreen from './src/screens/GradeSheet/GradeSheetScreen';
import HelpScreen from './src/screens/Help/HelpScreen';

export type RootStackParamList = {
  Welcome: undefined;
  SchoolData: undefined;
  TermsConditions: { onOnboardingComplete?: () => void };
  Home: undefined;
  GradeSheet: { classId: string };
  Settings: undefined;
  Statistics: undefined;
  Help: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const navigationRef = useNavigationContainerRef<RootStackParamList>();

  useEffect(() => {
    checkOnboardingStatus();

    const subscription = ScreenOrientation.addOrientationChangeListener((event) => {
      console.log('Orientation changed:', event.orientationInfo.orientation);
    });

    return () => {
      ScreenOrientation.removeOrientationChangeListener(subscription);
    };
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      const onboardingComplete = await SecureStorage.isOnboardingComplete();
      setIsOnboardingComplete(onboardingComplete);
    } catch (error) {
      console.error('Erro ao verificar onboarding:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const resetAppNavigation = () => {
    navigationRef.reset({
      index: 0,
      routes: [{ name: 'Home' }],
    });
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.surface }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <SettingsProvider resetAppNavigation={resetAppNavigation}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isOnboardingComplete ? (
            // Fluxo principal após onboarding
            <>
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="GradeSheet" component={GradeSheetScreen} />
              <Stack.Screen name="Settings" component={SettingsScreen} />
              <Stack.Screen name="Statistics" component={StatisticsScreen} />
              <Stack.Screen name="Help" component={HelpScreen} />
            </>
          ) : (
            // Fluxo de onboarding
            <>
              <Stack.Screen name="Welcome" component={WelcomeScreen} />
              <Stack.Screen name="SchoolData" component={SchoolDataScreen} />
              <Stack.Screen
                name="TermsConditions"
                component={TermsConditionsScreen}
                initialParams={{ onOnboardingComplete: () => setIsOnboardingComplete(true) }}
              />
            </>
          )}
        </Stack.Navigator>
      </SettingsProvider>
    </NavigationContainer>
  );
}