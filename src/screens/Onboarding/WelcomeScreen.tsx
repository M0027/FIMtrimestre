import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { StackNavigationProp, StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App';
import { COLORS } from '../../utils/formatters/constants';

const { width, height } = Dimensions.get('window');

type WelcomeScreenProps = StackScreenProps<RootStackParamList, 'Welcome'>;

export default function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  useEffect(() => {
    // Permitir todas as orientações quando esta tela é montada
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);

    return () => {
      // Desbloquear a orientação quando esta tela é desmontada
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const handleGetStarted = () => {
    navigation.navigate('SchoolData');
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      
      {/* Conteúdo Principal */}
      <View style={styles.content}>
        <Text style={styles.welcomeText}>Bem-Vindo ao</Text>
        <Text style={styles.appName}>FimTrimestre</Text>
        <Text style={styles.subtitle}>
          A calculadora inteligente que simplifica a gestão de notas escolares
        </Text>
      </View>

      {/* Botão de Começar */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleGetStarted}>
          <Text style={styles.buttonText}>Começar</Text>
          <Text style={styles.buttonIcon}>→</Text>
        </TouchableOpacity>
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
    fontSize: 24,
    color: COLORS.textPrimary, // Texto preto
    textAlign: 'center',
    marginBottom: 10,
  },
  appName: {
    fontSize: 36,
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
    backgroundColor: COLORS.surface, // Fundo branco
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
    color: COLORS.primary, // Texto azul
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  buttonIcon: {
    color: COLORS.primary, // Ícone azul
    fontSize: 18,
    fontWeight: 'bold',
  },
});