import { useState, useCallback, useEffect } from 'react';
import { VoiceService, VoiceCommand } from '../services/voiceService';
import { Alert } from 'react-native';

interface UseVoiceInputProps {
  onNumberInput?: (value: number) => void;
  onNavigation?: (command: string) => void;
  autoAdvance?: boolean;
}

export const useVoiceInput = ({
  onNumberInput,
  onNavigation,
  autoAdvance = true
}: UseVoiceInputProps = {}) => {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<VoiceCommand | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Processar comando recebido
  const processCommand = useCallback((command: VoiceCommand) => {
    setLastCommand(command);
    setError(null);

    switch (command.type) {
      case 'number':
        onNumberInput?.(command.value as number);
        // Avançar automaticamente após inserir número
        if (autoAdvance) {
          setTimeout(() => {
            onNavigation?.('next');
          }, 500);
        }
        break;

      case 'navigation':
        onNavigation?.(command.value as string);
        break;

      default:
        console.warn('Tipo de comando não tratado:', command.type);
    }
  }, [onNumberInput, onNavigation, autoAdvance]);

  // Iniciar escuta
  const startListening = useCallback(async (timeout: number = 7000) => {
    try {
      setError(null);
      await VoiceService.startVoiceInput(processCommand, setError, timeout);
      setIsListening(true);
    } catch (err: any) {
      setError(err.message || 'Erro ao iniciar voz');
      setIsListening(false);
    }
  }, [processCommand]);

  // Parar escuta
  const stopListening = useCallback(() => {
    VoiceService.stopVoiceInput();
    setIsListening(false);
    setError(null);
  }, []);

  // Feedback de erro
  useEffect(() => {
    if (error) {
      Alert.alert('Erro de Voz', error);
    }
  }, [error]);

  // Limpeza ao desmontar
  useEffect(() => {
    return () => {
      stopListening();
    };
  }, [stopListening]);

  return {
    isListening,
    startListening,
    stopListening,
    lastCommand,
    error,
    hasError: !!error,
  };
};