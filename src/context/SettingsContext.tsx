import React, { createContext, useState, useEffect, useContext, ReactNode, useCallback } from 'react';
import { Alert } from 'react-native';
import { AppSettings, SecureStorage } from '../services/secureStorage';
import { RootStackParamList } from '../../App';
import { StackNavigationProp } from '@react-navigation/stack';

interface SettingsContextType {
  settings: AppSettings;
  updateSettings: (key: keyof AppSettings, value: any) => void;
  saveWeights: () => Promise<void>;
  resetApp: () => Promise<void>;
  isLoadingSettings: boolean;
}

const defaultSettings: AppSettings = {
  weights: { acs: 40, apt: 60 },
  voiceEnabled: true,
  autoSave: true,
  theme: 'light',
};

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

interface SettingsProviderProps {
  children: ReactNode;
  resetAppNavigation: () => void;
}

export function SettingsProvider({ children, resetAppNavigation }: SettingsProviderProps) {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedSettings = await SecureStorage.loadAppSettings();
      setSettings(savedSettings);
    } catch (error) {
      console.error('Erro ao carregar configurações do SecureStorage:', error);
    } finally {
      setIsLoadingSettings(false);
    }
  };

  const debounce = useCallback((func: (...args: any[]) => void, wait: number) => {
    let timeout: any;
    return (...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  }, []);

  const saveSettingsDebounced = debounce(async (newSettings: AppSettings) => {
    try {
      await SecureStorage.saveAppSettings(newSettings);
    } catch (error) {
      console.error('Erro ao salvar configurações do SecureStorage (debounce):', error);
    }
  }, 1000);

  const updateSettings = useCallback((key: keyof AppSettings, value: any) => {
    setSettings(prev => {
      const newSettings = { ...prev, [key]: value };
      if (key !== 'weights') {
        saveSettingsDebounced(newSettings);
      }
      return newSettings;
    });
  }, [saveSettingsDebounced]);

  const saveWeights = useCallback(async () => {
    if (settings.weights.acs + settings.weights.apt !== 100) {
      Alert.alert('Erro', 'A soma dos pesos deve ser 100%');
      return;
    }
    try {
      await SecureStorage.saveWeights(settings.weights);
      Alert.alert('Sucesso', 'Pesos salvos com sucesso!');
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar os pesos');
    }
  }, [settings.weights]);

  const resetApp = useCallback(async () => {
    Alert.alert(
      'Reiniciar Aplicativo',
      'Tem certeza que deseja reiniciar o aplicativo? Todos os dados serão perdidos.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Reiniciar',
          style: 'destructive',
          onPress: async () => {
            try {
              await SecureStorage.clearAllData();
              setSettings(defaultSettings);
              setIsLoadingSettings(true);
              loadSettings();
              resetAppNavigation();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível reiniciar o aplicativo');
            }
          },
        },
      ]
    );
  }, [resetAppNavigation, loadSettings]);

  return (
    <SettingsContext.Provider 
      value={{
        settings,
        updateSettings,
        saveWeights,
        resetApp,
        isLoadingSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
