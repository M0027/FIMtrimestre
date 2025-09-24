import * as Speech from 'expo-speech';
import { Alert } from 'react-native';

export interface VoiceCommand {
  type: 'number' | 'navigation' | 'action';
  value: string | number;
  confidence: number;
}

export class VoiceService {
  private static isListening = false;
  private static currentTimeout: NodeJS.Timeout | null = null;
  private static onResultCallback: ((command: VoiceCommand) => void) | null = null;
  private static onErrorCallback: ((error: string) => void) | null = null;

  // Mapeamento de números em português
  private static numberMap: { [key: string]: number } = {
    'zero': 0, '0': 0,
    'um': 1, '1': 1, 'uno': 1,
    'dois': 2, '2': 2,
    'três': 3, '3': 3, 'tres': 3,
    'quatro': 4, '4': 4,
    'cinco': 5, '5': 5,
    'seis': 6, '6': 6, 'seiz': 6,
    'sete': 7, '7': 7,
    'oito': 8, '8': 8,
    'nove': 9, '9': 9,
    'dez': 10, '10': 10,
    'onze': 11, '11': 11,
    'doze': 12, '12': 12,
    'treze': 13, '13': 13,
    'catorze': 14, '14': 14, 'quatorze': 14,
    'quinze': 15, '15': 15,
    'dezesseis': 16, '16': 16, 'dezasseis': 16,
    'dezessete': 17, '17': 17, 'dezassete': 17,
    'dezoito': 18, '18': 18,
    'dezenove': 19, '19': 19,
    'vinte': 20, '20': 20
  };

  // Comandos de navegação
  private static navigationCommands: { [key: string]: string } = {
    'próximo': 'next',
    'proximo': 'next',
    'seguinte': 'next',
    'anterior': 'previous',
    'voltar': 'previous',
    'corrigir': 'correct',
    'apagar': 'correct',
    'limpar': 'correct',
    'confirmar': 'confirm',
    'ok': 'confirm',
    'pronto': 'confirm'
  };

  // Inicializar serviço de voz
  static async initialize(): Promise<boolean> {
    try {
      // Verificar se a voz está disponível
      const voices = await Speech.getAvailableVoicesAsync();
      console.log('Vozes disponíveis:', voices);
      return true;
    } catch (error) {
      console.error('Erro ao inicializar voz:', error);
      return false;
    }
  }

  // Falar texto
  static async speak(text: string, language: string = 'pt-PT'): Promise<void> {
    try {
      await Speech.stop(); // Parar qualquer fala anterior
      await Speech.speak(text, {
        language: language,
        pitch: 1.0,
        rate: 0.8,
        volume: 1.0,
      });
    } catch (error) {
      console.error('Erro na síntese de voz:', error);
      throw new Error('Não foi possível reproduzir áudio');
    }
  }

  // Parar fala
  static stopSpeaking(): void {
    Speech.stop();
  }

  // Processar comando de voz
  static processVoiceCommand(transcript: string): VoiceCommand | null {
    const normalizedText = transcript.toLowerCase().trim();
    
    // Tentar identificar como número primeiro
    const numberValue = this.numberMap[normalizedText];
    if (numberValue !== undefined) {
      return {
        type: 'number',
        value: numberValue,
        confidence: this.calculateConfidence(normalizedText, Object.keys(this.numberMap))
      };
    }

    // Tentar identificar como comando de navegação
    const navigationValue = this.navigationCommands[normalizedText];
    if (navigationValue) {
      return {
        type: 'navigation',
        value: navigationValue,
        confidence: this.calculateConfidence(normalizedText, Object.keys(this.navigationCommands))
      };
    }

    // Tentar encontrar correspondência parcial para números
    for (const [word, number] of Object.entries(this.numberMap)) {
      if (normalizedText.includes(word) && word.length > 1) {
        return {
          type: 'number',
          value: number,
          confidence: 0.7 // Confiança menor para correspondência parcial
        };
      }
    }

    // Tentar encontrar correspondência parcial para comandos
    for (const [word, command] of Object.entries(this.navigationCommands)) {
      if (normalizedText.includes(word) && word.length > 3) {
        return {
          type: 'navigation',
          value: command,
          confidence: 0.7
        };
      }
    }

    return null;
  }

  // Calcular confiança do reconhecimento
  private static calculateConfidence(transcript: string, vocabulary: string[]): number {
    const exactMatch = vocabulary.includes(transcript);
    if (exactMatch) return 0.95;

    const partialMatch = vocabulary.some(word => transcript.includes(word));
    if (partialMatch) return 0.7;

    return 0.3;
  }

  // Simular reconhecimento de voz (para demo - sem biblioteca de reconhecimento real)
  static async startVoiceInput(
    onResult: (command: VoiceCommand) => void,
    onError: (error: string) => void,
    timeout: number = 5000
  ): Promise<void> {
    if (this.isListening) {
      throw new Error('Já está ouvindo');
    }

    this.isListening = true;
    this.onResultCallback = onResult;
    this.onErrorCallback = onError;

    try {
      // Em uma implementação real, aqui usariamos uma biblioteca de reconhecimento de voz
      // Por enquanto, simulamos o comportamento
      await this.speak('Diga a nota ou comando');

      // Simular timeout
      this.currentTimeout = setTimeout(() => {
        this.stopVoiceInput();
        onError('Tempo esgotado. Nenhum comando detectado.');
      }, timeout);

    } catch (error) {
      this.isListening = false;
      throw error;
    }
  }

  // Parar entrada de voz
  static stopVoiceInput(): void {
    this.isListening = false;
    this.stopSpeaking();
    
    if (this.currentTimeout) {
      clearTimeout(this.currentTimeout);
      this.currentTimeout = null;
    }
    
    this.onResultCallback = null;
    this.onErrorCallback = null;
  }

  // Simular recebimento de comando (para demo)
  static simulateVoiceCommand(command: string): void {
    if (!this.isListening || !this.onResultCallback) return;

    const processedCommand = this.processVoiceCommand(command);
    if (processedCommand && processedCommand.confidence > 0.5) {
      this.onResultCallback(processedCommand);
      this.stopVoiceInput();
    } else {
      this.onErrorCallback?.(`Comando não reconhecido: "${command}"`);
    }
  }

  // Verificar se está ouvindo
  static getIsListening(): boolean {
    return this.isListening;
  }

  // Obter estatísticas de uso
  static getVoiceStats(): { totalCommands: number; successRate: number } {
    // Em uma implementação real, armazenaria estatísticas
    return { totalCommands: 0, successRate: 0 };
  }
}