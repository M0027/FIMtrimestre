import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App';
import { COLORS } from '../../utils/formatters/constants';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,

  runOnJS,
// Adicionado
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

// Crie um componente Animated a partir de TouchableOpacity
const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

type WelcomeScreenProps = StackScreenProps<RootStackParamList, 'Welcome'>;

export default function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(50);
  const buttonOpacity = useSharedValue(0);
  const buttonTranslateY = useSharedValue(50);
  const buttonShadowOpacity = useSharedValue(0); // Novo Shared Value para shadowOpacity

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);
    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      // Reset values before starting animation
      contentOpacity.value = 0;
      contentTranslateY.value = 50;
      buttonOpacity.value = 0;
      buttonTranslateY.value = 50;
      buttonShadowOpacity.value = 0; // Resetar shadowOpacity

      // Start entrance animations
      contentOpacity.value = withTiming(1, { duration: 1000 });
      contentTranslateY.value = withTiming(0, { duration: 1000 });

      buttonOpacity.value = withDelay(200, withTiming(1, { duration: 1200 }));
      buttonTranslateY.value = withDelay(200, withTiming(0, { duration: 1200 }));
      buttonShadowOpacity.value = withDelay(200, withTiming(0.1, { duration: 1200 })); // Animar entrada da sombra

      return () => {
        // Optional: Perform any cleanup if needed when the screen loses focus
      };
    }, [contentOpacity, contentTranslateY, buttonOpacity, buttonTranslateY, buttonShadowOpacity])
  );

  const contentAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: contentOpacity.value,
      transform: [{ translateY: contentTranslateY.value }],
    };
  });

  const buttonAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: buttonOpacity.value,
      transform: [{ translateY: buttonTranslateY.value }],
      shadowOpacity: buttonShadowOpacity.value, // Aplicar shadowOpacity animada
    };
  });

  const handleGetStarted = () => {
    // Exit animations
    contentOpacity.value = withTiming(0, { duration: 500 });
    contentTranslateY.value = withTiming(-50, { duration: 500 });

    buttonOpacity.value = withTiming(0, { duration: 500 });
    buttonTranslateY.value = withTiming(-50, { duration: 500 });
    buttonShadowOpacity.value = withTiming(0, { duration: 500 }, () => { // Animar saída da sombra
      runOnJS(navigation.navigate)('SchoolData');
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.surface} barStyle="dark-content" />

      {/* Conteúdo Principal */}
      <Animated.View style={[styles.content, contentAnimatedStyle]}>
        <Text style={styles.welcomeText}>Bem-Vindo ao</Text>
        <Text style={styles.appName}>FimTrimestre</Text>
        <Text style={styles.subtitle}>
          Simplifica a gestão de notas escolares
        </Text>
      </Animated.View>

      {/* Botão de Começar */}
      <View style={styles.buttonContainer}>
        <AnimatedTouchableOpacity
          style={[styles.button, buttonAnimatedStyle]} // Aplica as animações diretamente ao botão
          onPress={handleGetStarted}
        >
          <Text style={styles.buttonText}>Começar</Text>
          <Text style={styles.buttonIcon}>→</Text>
        </AnimatedTouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface, // Fundo branco
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  welcomeText: {
    fontSize: 26,
    color: COLORS.black, // Texto preto
    textAlign: 'center',
    marginBottom: 10,
    fontWeight:'bold'
  },
  appName: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.primary, // Azul principal
    textAlign: 'center',
    marginBottom: 20,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary, // Texto cinza
    textAlign: 'center',
    lineHeight: 24,
  },
  buttonContainer: {
    padding: 40,
    paddingBottom: 60,
  },
  button: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary, // Fundo branco
    borderWidth: 2,
    borderColor: COLORS.primary, // Borda azul
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: COLORS.surface, // Texto azul
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  buttonIcon: {
    color: COLORS.surface, // Ícone azul
    fontSize: 18,
    fontWeight: 'bold',
  },
});