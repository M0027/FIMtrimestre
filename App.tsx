import React, { useState, useEffect } from 'react';
import { NavigationContainer, useNavigationContainerRef, StackActions} from '@react-navigation/native';
import { createStackNavigator} from '@react-navigation/stack';
import { ActivityIndicator, View } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';
import { COLORS } from './src/utils/formatters/constants';
import { SecureStorage } from './src/services/secureStorage';
import { SettingsProvider } from './src/context/SettingsContext';
import { ThemeProvider } from './src/context/Them'; // Import ThemeProvider
import SettingsScreen from './src/screens/Settings/SettingsScreen';
import StatisticsScreen from './src/screens/Statistics/StatisticsScreen';

// Importar screens
import WelcomeScreen from './src/screens/Onboarding/WelcomeScreen';
import SchoolDataScreen from './src/screens/Onboarding/SchoolDataScreen';
import TermsConditionsScreen from './src/screens/Onboarding/TermsConditionsScreen';
import HomeScreen from './src/screens/Home/HomeScreen';
import GradeSheetScreen from './src/screens/GradeSheet/GradeSheetScreen';
import HelpScreen from './src/screens/Help/HelpScreen';
import PinConfirmSreen from'./src/screens/PinConfirme/'

export type RootStackParamList = {
  PinVerification: undefined;
  // PinConfirmSreen: undefined;
  Welcome: undefined;
  SchoolData: undefined;
  PinConfirmation: { schoolName: string; teacherName: string; pin: string };
  TermsConditions: { onOnboardingComplete?: () => void };
  Home: undefined;
  PinConfirmSreen: undefined;
  GradeSheet: { classId: string };
  Settings: undefined;
  Statistics: undefined;
  Help: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [initialRoute, setInitialRoute] = useState<keyof RootStackParamList>('Welcome');
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);

  useEffect(() => {
    checkAppStatus();

    const subscription = ScreenOrientation.addOrientationChangeListener((event) => {
      console.log('Orientation changed:', event.orientationInfo.orientation);
    });

    return () => {
      ScreenOrientation.removeOrientationChangeListener(subscription);
    };
  }, []);

  const checkAppStatus = async () => {
    try {
      const onboardingComplete = await SecureStorage.isOnboardingComplete();
      const hasPin = await SecureStorage.hasPin();

      if (onboardingComplete && hasPin) {
        setInitialRoute('PinConfirmSreen');
      } else {
        setInitialRoute('Welcome');
      }
    } catch (error) {
      console.error('Erro ao verificar status do app:', error);
      setInitialRoute('Welcome');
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
        {/* <Text>Carregando...</Text> */}
      </View>
    );
  }

  return (
    <ThemeProvider>
    <NavigationContainer ref={navigationRef}>
      <SettingsProvider resetAppNavigation={resetAppNavigation}>
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRoute}>
          <Stack.Screen name="PinConfirmSreen" component={PinConfirmSreen} />
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="SchoolData" component={SchoolDataScreen} />
          {/* <Stack.Screen name="PinConfirmation" component={PinConfirmationScreen} /> */}
          <Stack.Screen
            name="TermsConditions"
            component={TermsConditionsScreen}
            initialParams={{ onOnboardingComplete: () => setIsOnboardingComplete(true) }}
          />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="GradeSheet" component={GradeSheetScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="Statistics" component={StatisticsScreen} />
          <Stack.Screen name="Help" component={HelpScreen} />
        </Stack.Navigator>
      </SettingsProvider>
    </NavigationContainer>
  </ThemeProvider>
  );
}