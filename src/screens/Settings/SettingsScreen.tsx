import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  StatusBar,
} from 'react-native';
import { StackNavigationProp, StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App';
import { COLORS } from '../../utils/formatters/constants';
import { SecureStorage, AppSettings } from '../../services/secureStorage';
import FooterNav from '../../components/Navigation/FooterNav';
import { useSettings } from '../../context/SettingsContext';

type SettingsScreenProps = StackScreenProps<RootStackParamList, 'Settings'>;

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { settings, updateSettings, saveWeights, resetApp, isLoadingSettings: isLoading } = useSettings();
  const [schoolData, setSchoolData] = useState<any>(null);

  // Carregar dados da escola separadamente, pois não fazem parte das configurações globais
  useEffect(() => {
    const loadSchoolData = async () => {
      try {
        const schoolInfo = await SecureStorage.loadSchoolData();
        setSchoolData(schoolInfo);
      } catch (error) {
        console.error('Erro ao carregar dados da escola:', error);
      }
    };
    loadSchoolData();

    // Permitir todas as orientações quando esta tela é montada
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);

    return () => {
      // Desbloquear a orientação quando esta tela é desmontada
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const handleWeightChange = (type: keyof typeof settings.weights, value: string) => {
    const numValue = parseInt(value) || 0;
    updateSettings('weights', { ...settings.weights, [type]: Math.min(100, Math.max(0, numValue)) });
  };

  const handleSettingChange = (key: keyof AppSettings, value: any) => {
    updateSettings(key, value);
  };

  const handleResetApp = () => {
    resetApp();
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando configurações...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Definições</Text>
        <Text style={styles.subtitle}>Configure o aplicativo conforme suas necessidades</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Seção: Pesos das Avaliações */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Pesos das Avaliações</Text>
          <Text style={styles.sectionDescription}>
            Defina a percentagem de cada tipo de avaliação no cálculo da média final
          </Text>

          <View style={styles.weightsContainer}>
            <View style={styles.weightInput}>
              <Text style={styles.weightLabel}>ACS (%)</Text>
              <TextInput
                style={styles.input}
                value={settings.weights.acs.toString()}
                onChangeText={(value) => handleWeightChange('acs', value)}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>

            <Text style={styles.weightsPlus}>+</Text>

            <View style={styles.weightInput}>
              <Text style={styles.weightLabel}>APT (%)</Text>
              <TextInput
                style={styles.input}
                value={settings.weights.apt.toString()}
                onChangeText={(value) => handleWeightChange('apt', value)}
                keyboardType="numeric"
                maxLength={3}
              />
            </View>

            <Text style={styles.weightsEquals}>=</Text>

            <View style={styles.weightTotal}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={[
                styles.totalValue,
                settings.weights.acs + settings.weights.apt !== 100 && styles.totalError
              ]}>
                {settings.weights.acs + settings.weights.apt}%
              </Text>
            </View>
          </View>

          <TouchableOpacity 
            style={[
              styles.saveButton,
              settings.weights.acs + settings.weights.apt !== 100 && styles.saveButtonDisabled
            ]}
            onPress={saveWeights}
            disabled={settings.weights.acs + settings.weights.apt !== 100}
          >
            <Text style={styles.saveButtonText}>Salvar Pesos</Text>
          </TouchableOpacity>
        </View>

        {/* Seção: Preferências */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚙️ Preferências</Text>
          
          <View style={styles.preferenceItem}>
            <View style={styles.preferenceInfo}>
              <Text style={styles.preferenceLabel}>Modo Voz</Text>
              <Text style={styles.preferenceDescription}>
                Ativar reconhecimento de voz para inserção rápida de notas
              </Text>
            </View>
            <Switch
              value={settings.voiceEnabled}
              onValueChange={(value) => handleSettingChange('voiceEnabled', value)}
              trackColor={{ false: '#767577', true: COLORS.primary + '80' }}
              thumbColor={settings.voiceEnabled ? COLORS.primary : '#f4f3f4'}
            />
          </View>

          <View style={styles.preferenceItem}>
            <View style={styles.preferenceInfo}>
              <Text style={styles.preferenceLabel}>Auto-Save</Text>
              <Text style={styles.preferenceDescription}>
                Salvar automaticamente as alterações enquanto digita
              </Text>
            </View>
            <Switch
              value={settings.autoSave}
              onValueChange={(value) => handleSettingChange('autoSave', value)}
              trackColor={{ false: '#767577', true: COLORS.primary + '80' }}
              thumbColor={settings.autoSave ? COLORS.primary : '#f4f3f4'}
            />
          </View>
        </View>
        {/* Seção: Dados da Escola (Exemplo de exibição) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🏫 Dados da Escola</Text>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Nome da Escola:</Text>
            <Text style={styles.detailValue}>{schoolData?.schoolName || 'N/A'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Nome do Professor:</Text>
            <Text style={styles.detailValue}>{schoolData?.teacherName || 'N/A'}</Text>
          </View>
        </View>

        {/* Seção: Ações */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔥 Ações</Text>
          <TouchableOpacity style={[styles.actionButton, styles.resetButton]} onPress={handleResetApp}>
            <Text style={styles.actionButtonText}>Reiniciar Aplicativo (Apagar Dados)</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <FooterNav />
    </View>
  );
}

// Remover a função debounce daqui, pois agora está no contexto

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 20,
    backgroundColor: COLORS.primary,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.surface,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.surface,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 15,
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  sectionDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 15,
  },
  weightsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  weightInput: {
    alignItems: 'center',
  },
  weightLabel: {
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 5,
  },
  input: {
    width: 60,
    height: 40,
    borderColor: '#e2e8f0',
    borderWidth: 1,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 16,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  weightsPlus: {
    fontSize: 20,
    color: COLORS.textSecondary,
    marginHorizontal: 10,
  },
  weightsEquals: {
    fontSize: 20,
    color: COLORS.textSecondary,
    marginHorizontal: 10,
  },
  weightTotal: {
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    color: COLORS.textPrimary,
    marginBottom: 5,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  totalError: {
    color: COLORS.error,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: COLORS.gray,
  },
  saveButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  preferenceItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  preferenceInfo: {
    flex: 1,
    marginRight: 10,
  },
  preferenceLabel: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  preferenceDescription: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.textPrimary,
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  actionButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: COLORS.error,
    marginTop: 10,
  },
});