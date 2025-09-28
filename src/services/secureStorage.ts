import * as SecureStore from 'expo-secure-store';

export interface SchoolData {
  schoolName: string;
  teacherName: string;
  pin: string;
}

export interface AppSettings {
  weights: {
    acs: number;
    apt: number;
  };
  voiceEnabled: boolean;
  autoSave: boolean;
  theme: 'light' | 'dark';
}

export class SecureStorage {
  private static readonly KEYS = {
    SCHOOL_DATA: 'school_data',
    ONBOARDING_COMPLETE: 'onboarding_complete',
    APP_PIN: 'app_pin',
    APP_SETTINGS: 'app_settings',
  };

  // Configurações padrão
  private static defaultSettings: AppSettings = {
    weights: { acs: 40, apt: 60 },
    voiceEnabled: true,
    autoSave: true,
    theme: 'light',
  };

  // Salvar dados da escola
  static async saveSchoolData(data: SchoolData): Promise<void> {
    try {
      const encryptedData = this.simpleEncrypt(JSON.stringify(data));
      await SecureStore.setItemAsync(this.KEYS.SCHOOL_DATA, encryptedData);
      await SecureStore.setItemAsync(this.KEYS.APP_PIN, data.pin);
    } catch (error) {
      throw new Error('Falha ao salvar dados da escola');
    }
  }

  // Carregar dados da escola
  static async loadSchoolData(): Promise<SchoolData | null> {
    try {
      const encryptedData = await SecureStore.getItemAsync(this.KEYS.SCHOOL_DATA);
      if (!encryptedData) return null;

      const decryptedData = this.simpleDecrypt(encryptedData);
      return JSON.parse(decryptedData);
    } catch (error) {
      console.error('Erro ao carregar dados da escola:', error);
      return null;
    }
  }

  // Salvar configurações do app
  static async saveAppSettings(settings: AppSettings): Promise<void> {
    try {
      const encryptedSettings = this.simpleEncrypt(JSON.stringify(settings));
      await SecureStore.setItemAsync(this.KEYS.APP_SETTINGS, encryptedSettings);
    } catch (error) {
      throw new Error('Falha ao salvar configurações');
    }
  }

  // Carregar configurações do app
  static async loadAppSettings(): Promise<AppSettings> {
    try {
      const encryptedSettings = await SecureStore.getItemAsync(this.KEYS.APP_SETTINGS);
      if (!encryptedSettings) return this.defaultSettings;

      const decryptedSettings = this.simpleDecrypt(encryptedSettings);
      return { ...this.defaultSettings, ...JSON.parse(decryptedSettings) };
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      return this.defaultSettings;
    }
  }

  // Salvar apenas os pesos
  static async saveWeights(weights: { acs: number; apt: number }): Promise<void> {
    try {
      const currentSettings = await this.loadAppSettings();
      const updatedSettings = { ...currentSettings, weights };
      await this.saveAppSettings(updatedSettings);
    } catch (error) {
      throw new Error('Falha ao salvar pesos');
    }
  }

  // Carregar apenas os pesos
  static async loadWeights(): Promise<{ acs: number; apt: number }> {
    try {
      const settings = await this.loadAppSettings();
      return settings.weights;
    } catch (error) {
      console.error('Erro ao carregar pesos:', error);
      return this.defaultSettings.weights;
    }
  }

  // Verificar se onboarding foi completado
  static async isOnboardingComplete(): Promise<boolean> {
    try {
      const complete = await SecureStore.getItemAsync(this.KEYS.ONBOARDING_COMPLETE);
      return complete === 'true';
    } catch (error) {
      return false;
    }
  }

  // Marcar onboarding como completo
  static async setOnboardingComplete(complete: boolean): Promise<void> {
    try {
      await SecureStore.setItemAsync(this.KEYS.ONBOARDING_COMPLETE, complete.toString());
    } catch (error) {
      throw new Error('Falha ao salvar estado do onboarding');
    }
  }

  // Verificar PIN
  static async verifyPin(pin: string): Promise<boolean> {
    try {
      const savedPin = await SecureStore.getItemAsync(this.KEYS.APP_PIN);
      return savedPin === pin;
    } catch (error) {
      return false;
    }
  }

  // Verificar se um PIN existe
  static async hasPin(): Promise<boolean> {
    try {
      const savedPin = await SecureStore.getItemAsync(this.KEYS.APP_PIN);
      return savedPin !== null;
    } catch (error) {
      console.error('Erro ao verificar existência do PIN:', error);
      return false;
    }
  }

  // Criptografia simples
  private static simpleEncrypt(text: string): string {
    return btoa(unescape(encodeURIComponent(text)));
  }

  private static simpleDecrypt(encryptedText: string): string {
    return decodeURIComponent(escape(atob(encryptedText)));
  }

  // Limpar todos os dados
  static async clearAllData(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(this.KEYS.SCHOOL_DATA);
      await SecureStore.deleteItemAsync(this.KEYS.ONBOARDING_COMPLETE);
      await SecureStore.deleteItemAsync(this.KEYS.APP_PIN);
      await SecureStore.deleteItemAsync(this.KEYS.APP_SETTINGS);
    } catch (error) {
      console.error('Erro ao limpar dados:', error);
    }
  }
}