import * as Speech from 'expo-speech';

export class VoiceService {
  static async speak(text: string): Promise<void> {
    try {
      await Speech.speak(text, {
        language: 'pt-PT', // ou 'pt-BR' dependendo do sotaque
        pitch: 1.0,
        rate: 0.8,
      });
    } catch (error) {
      console.error('Erro na fala:', error);
    }
  }

  static stop(): void {
    Speech.stop();
  }

  // Para reconhecimento de voz, usaremos uma abordagem simplificada
  // já que expo-speech não faz reconhecimento, apenas síntese
  static getNumberFromText(text: string): number | null {
    const numberMap: { [key: string]: number } = {
      'zero': 0, 'um': 1, 'dois': 2, 'três': 3, 'quatro': 4, 'cinco': 5,
      'seis': 6, 'sete': 7, 'oito': 8, 'nove': 9, 'dez': 10,
      'onze': 11, 'doze': 12, 'treze': 13, 'catorze': 14, 'quinze': 15,
      'dezesseis': 16, 'dezessete': 17, 'dezoito': 18, 'dezenove': 19, 'vinte': 20
    };
    
    const normalizedText = text.toLowerCase().trim();
    return numberMap[normalizedText] || null;
  }
}