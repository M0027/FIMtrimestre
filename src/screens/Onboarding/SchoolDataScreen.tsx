import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StackNavigationProp, StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App';
import { COLORS } from '../../utils/formatters/constants';
import { SecureStorage } from '../../services/secureStorage';

type SchoolDataScreenProps = StackScreenProps<RootStackParamList, 'SchoolData'>;

export default function SchoolDataScreen({ navigation }: SchoolDataScreenProps) {
  const [schoolName, setSchoolName] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  useEffect(() => {
    // Permitir todas as orientações quando esta tela é montada
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);

    return () => {
      // Desbloquear a orientação quando esta tela é desmontada
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const handleContinue = async () => {
    // Validações
    if (!schoolName.trim() || !teacherName.trim()) {
      Alert.alert('Campos obrigatórios', 'Por favor, preencha o nome da escola e seu nome.');
      return;
    }

    if (pin.length !== 4 || !/^\d+$/.test(pin)) {
      Alert.alert('PIN inválido', 'O PIN deve ter exatamente 4 dígitos numéricos.');
      return;
    }

    if (pin !== confirmPin) {
      Alert.alert('PIN não coincide', 'Os PINs digitados não são iguais.');
      return;
    }

    try {
      // Salvar dados de forma segura
      await SecureStorage.saveSchoolData({
        schoolName: schoolName.trim(),
        teacherName: teacherName.trim(),
        pin: pin,
      });

      navigation.navigate('TermsConditions', {});
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar os dados. Tente novamente.');
    }
  };

  const isFormValid = schoolName.trim() && teacherName.trim() && pin.length === 4 && pin === confirmPin;

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Dados da Escola</Text>
          <Text style={styles.subtitle}>
            Configure suas informações para personalizar a experiência
          </Text>
        </View>

        {/* Formulário */}
        <View style={styles.form}>
          {/* Nome da Escola */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome da Escola *</Text>
            <TextInput
              style={styles.input}
              value={schoolName}
              onChangeText={setSchoolName}
              placeholder="Ex: Escola Primária Completa de Maputo"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          {/* Seu Nome */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Seu Nome *</Text>
            <TextInput
              style={styles.input}
              value={teacherName}
              onChangeText={setTeacherName}
              placeholder="Ex: Professor João"
              placeholderTextColor={COLORS.textSecondary}
            />
          </View>

          {/* PIN de Segurança */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>PIN de Segurança (4 dígitos) *</Text>
            <TextInput
              style={styles.input}
              value={pin}
              onChangeText={setPin}
              placeholder="****"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
            />
          </View>

          {/* Confirmar PIN */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirmar PIN *</Text>
            <TextInput
              style={styles.input}
              value={confirmPin}
              onChangeText={setConfirmPin}
              placeholder="****"
              placeholderTextColor={COLORS.textSecondary}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
            />
          </View>

          <Text style={styles.securityNote}>
            🔒 Seus dados serão armazenados de forma segura no seu dispositivo
          </Text>
        </View>

        {/* Botões */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.continueButton, !isFormValid && styles.disabledButton]}
            onPress={handleContinue}
            disabled={!isFormValid}
          >
            <Text style={styles.continueButtonText}>Continuar</Text>
            <Text style={styles.continueButtonIcon}>→</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  form: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.textSecondary,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.surface,
  },
  securityNote: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 20,
    fontStyle: 'italic',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 40,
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
  continueButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  disabledButton: {
    backgroundColor: COLORS.textSecondary,
    opacity: 0.6,
  },
  continueButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  continueButtonIcon: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
});