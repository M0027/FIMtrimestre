import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App'; // Assuming App.tsx is in the root
import { COLORS } from '../../utils/formatters/constants';
import { SecureStorage } from '../../services/secureStorage';
import { useNavigation} from '@react-navigation/native';

type TermsConditionsScreenProps = StackScreenProps<RootStackParamList, 'TermsConditions'>;

export default function TermsConditionsScreen({ navigation, route }: TermsConditionsScreenProps) {
  const [accepted, setAccepted] = useState(false);
  const { onOnboardingComplete } = route.params;
  const navigate = useNavigation()

  useEffect(() => {
    // Permitir todas as orientações quando esta tela é montada
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);

    return () => {
      // Desbloquear a orientação quando esta tela é desmontada
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const handleAccept = async () => {
    if (!accepted) {
      Alert.alert('Aceitação necessária', 'Por favor, leia e aceite os termos e condições para continuar.');
      return;
    }

    try {
      await SecureStorage.setOnboardingComplete(true);
      if (onOnboardingComplete) {
        onOnboardingComplete();
        navigation.navigate({name: 'Home'})
      }

    } catch (error) {
      Alert.alert('Erro', 'Não foi possível completar a configuração. Tente novamente.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.surface} barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Termos e Condições</Text>
        <Text style={styles.subtitle}>
          Por favor, leia atentamente antes de utilizar o aplicativo
        </Text>
      </View>

      {/* Conteúdo dos Termos */}
      <ScrollView style={styles.termsContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.termsTitle}>1. Aceitação dos Termos</Text>
        <Text style={styles.termsText}>
          Ao utilizar o FimTrimestre, você concorda com estes termos e condições. 
          O aplicativo é destinado exclusivamente para uso educacional por professores.
        </Text>

        <Text style={styles.termsTitle}>2. Armazenamento de Dados</Text>
        <Text style={styles.termsText}>
          Todos os dados são armazenados localmente no seu dispositivo. 
          Não coletamos ou transmitimos informações pessoais para servidores externos.
        </Text>

        <Text style={styles.termsTitle}>3. Responsabilidade</Text>
        <Text style={styles.termsText}>
          Você é responsável pela precisão dos dados inseridos. 
          Recomendamos verificar os cálculos manualmente para garantir exactidão.
        </Text>

        <Text style={styles.termsTitle}>4. Uso Adequado</Text>
        <Text style={styles.termsText}>
          O aplicativo é fornecido "como está" para facilitar cálculos educacionais. 
          Não nos responsabilizamos por decisões tomadas com base nos resultados.
        </Text>

        <Text style={styles.termsTitle}>5. Segurança</Text>
        <Text style={styles.termsText}>
          Utilize o PIN de segurança para proteger seus dados locais. 
          Mantenha seu dispositivo seguro para prevenir acesso não autorizado.
        </Text>

        <Text style={styles.termsNote}>
          Última atualização: {new Date().toLocaleDateString('pt-MZ')}
        </Text>
      </ScrollView>

      {/* Checkbox de Aceitação */}
      <TouchableOpacity 
        style={styles.checkboxContainer}
        onPress={() => setAccepted(!accepted)}
      >
        <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
          {accepted && <Text style={styles.checkboxIcon}>✓</Text>}
        </View>
        <Text style={styles.checkboxLabel}>
          Li e concordo com os termos e condições acima
        </Text>
      </TouchableOpacity>

      {/* Botões */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.acceptButton, !accepted && styles.disabledButton]}
          onPress={handleAccept}
          disabled={!accepted}
        >
          <Text style={styles.acceptButtonText}>
            {accepted ? 'Aceitar e Continuar' : 'Aceitar Termos'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  termsContent: {
    flex: 1,
    marginBottom: 20,
  },
  termsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.primaryDark,
    marginTop: 20,
    marginBottom: 8,
  },
  termsText: {
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 20,
    marginBottom: 16,
  },
  termsNote: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
    marginTop: 30,
    textAlign: 'center',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: COLORS.textSecondary,
    borderRadius: 4,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkboxIcon: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  backButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.textSecondary,
  },
  backButtonText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    fontWeight: '600',
  },
  acceptButton: {
    flex: 1,
    marginLeft: 12,
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: COLORS.textSecondary,
    opacity: 0.6,
  },
  acceptButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
});