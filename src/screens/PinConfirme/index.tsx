import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, Alert, StatusBar } from 'react-native';
import { useNavigation, useFocusEffect, StackActions, StackScreenProps } from '@react-navigation/native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  runOnJS,
  createAnimatedComponent,
} from 'react-native-reanimated';
import PinInput from '../../components/PinIput';
import CustomButton from '../../components/CostamoButton';
import { SecureStorage, SchoolData } from '../../services/secureStorage';
import { ThemeContext, useTheme } from '../../context/Them';
import { COLORS } from '../../utils/formatters/constants';
import { RootStackParamList } from '../../../App'; // Assuming RootStackParamList is in App.tsx

const AnimatedCustomButton = Animated.createAnimatedComponent(CustomButton);

type PinConfirmationScreenProps = StackScreenProps<RootStackParamList, 'PinConfirmation'>;

export default function PinConfirmationScreen({ navigation, route }: PinConfirmationScreenProps) {
//   const { schoolName, teacherName, pin: initialPin } = route.params;
  const [confirmPin, setConfirmPin] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const { theme } = useTheme();

  // Animation shared values
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(50);
  const subtitleOpacity = useSharedValue(0);
  const subtitleTranslateY = useSharedValue(50);
  const pinInputOpacity = useSharedValue(0);
  const pinInputTranslateY = useSharedValue(50);
  const buttonOpacity = useSharedValue(0);
  const buttonTranslateY = useSharedValue(50);
  const buttonShadowOpacity = useSharedValue(0);

  useFocusEffect(
    React.useCallback(() => {
      // Reset values before starting animation
      titleOpacity.value = 0;
      titleTranslateY.value = 50;
      subtitleOpacity.value = 0;
      subtitleTranslateY.value = 50;
      pinInputOpacity.value = 0;
      pinInputTranslateY.value = 50;
      buttonOpacity.value = 0;
      buttonTranslateY.value = 50;
      buttonShadowOpacity.value = 0;

      // Start entrance animations
      titleOpacity.value = withTiming(1, { duration: 800 });
      titleTranslateY.value = withTiming(0, { duration: 800 });

      subtitleOpacity.value = withDelay(100, withTiming(1, { duration: 900 }));
      subtitleTranslateY.value = withDelay(100, withTiming(0, { duration: 900 }));

      pinInputOpacity.value = withDelay(200, withTiming(1, { duration: 1000 }));
      pinInputTranslateY.value = withDelay(200, withTiming(0, { duration: 1000 }));

      buttonOpacity.value = withDelay(300, withTiming(1, { duration: 1100 }));
      buttonTranslateY.value = withDelay(300, withTiming(0, { duration: 1100 }));
      buttonShadowOpacity.value = withDelay(300, withTiming(0.1, { duration: 1100 }));

      return () => {
        // Optional cleanup when screen loses focus
      };
    }, [
      titleOpacity, titleTranslateY,
      subtitleOpacity, subtitleTranslateY,
      pinInputOpacity, pinInputTranslateY,
      buttonOpacity, buttonTranslateY, buttonShadowOpacity
    ])
  );

  const titleAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: titleOpacity.value,
      transform: [{ translateY: titleTranslateY.value }],
    };
  });

  const subtitleAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: subtitleOpacity.value,
      transform: [{ translateY: subtitleTranslateY.value }],
    };
  });

  const pinInputAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: pinInputOpacity.value,
      transform: [{ translateY: pinInputTranslateY.value }],
    };
  });

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: buttonOpacity.value,
      transform: [{ translateY: buttonTranslateY.value }],
      shadowOpacity: buttonShadowOpacity.value,
    };
  });

  const exitAnimations = (callback: () => void) => {
    titleOpacity.value = withTiming(0, { duration: 300 });
    titleTranslateY.value = withTiming(-50, { duration: 300 });
    subtitleOpacity.value = withTiming(0, { duration: 300 });
    subtitleTranslateY.value = withTiming(-50, { duration: 300 });
    pinInputOpacity.value = withTiming(0, { duration: 300 });
    pinInputTranslateY.value = withTiming(-50, { duration: 300 });
    buttonOpacity.value = withTiming(0, { duration: 300 });
    buttonTranslateY.value = withTiming(-50, { duration: 300 });
    buttonShadowOpacity.value = withTiming(0, { duration: 300 }, () => {
      runOnJS(callback)();
    });
  };

  const handlePinConfirmation = async () => {
    if (confirmPin.length !== 4) {
      Alert.alert('Erro', 'Por favor, insira um PIN de 4 dígitos para confirmar.');
      return;
    }

    
    // if (confirmPin !== initialPin) {
        //   Alert.alert('Erro', 'O PIN inserido não coincide. Tente novamente.');
        //   setConfirmPin('');
        //   return;
        // }
        
        setIsSaving(true);
        try {
            // Save school data and mark onboarding complete
            SecureStorage.verifyPin(confirmPin)
    //   const schoolData: SchoolData = {
    //     schoolName,
    //     teacherName,
    //     pin: initialPin,
    //   };
    //   await SecureStorage.saveSchoolData(schoolData);
    //   await SecureStorage.setOnboardingComplete(true);

      exitAnimations(() => navigation.dispatch(StackActions.replace('TermsConditions', { onOnboardingComplete: () => { /* no-op here, handled in App.tsx */ } })));
    } catch (error) {
      console.error('Erro ao salvar dados:', error);
      Alert.alert('PIN incorrecto');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar backgroundColor={theme.background} barStyle={theme.dark ? 'light-content' : 'dark-content'} />
      <Animated.Text style={[styles.title, { color: theme.text }, titleAnimatedStyle]}>
        Digite o seu PIN
      </Animated.Text>
      <Animated.Text style={[styles.subtitle, { color: theme.text }, subtitleAnimatedStyle]}>
        Por favor, insira seu PIN para continuar.
      </Animated.Text>
      <Animated.View style={pinInputAnimatedStyle}>
        <PinInput value={confirmPin} onChangeText={setConfirmPin} />
      </Animated.View>
      <AnimatedCustomButton
        title="Confirmar e Continuar"
        onPress={handlePinConfirmation}
        loading={isSaving}
        disabled={confirmPin.length !== 4 || isSaving}
        style={buttonAnimatedStyle}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 10,
    color: COLORS.primaryDark,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 30,
    textAlign: 'center',
    color: COLORS.textSecondary,
  },
});