import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Vibration,
  Alert,
} from 'react-native';
import { VoiceService, VoiceCommand } from '../../services/voiceService';
import { COLORS } from '../../utils/formatters/constants';

interface VoiceButtonProps {
  onCommand: (command: VoiceCommand) => void;
  onError?: (error: string) => void;
  onListeningChange?: (isListening: boolean) => void;
  timeout?: number;
  style?: any;
}

export default function VoiceButton({ 
  onCommand, 
  onError, 
  onListeningChange,
  timeout = 7000,
  style 
}: VoiceButtonProps) {
  const [isListening, setIsListening] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));
  const [statusText, setStatusText] = useState('');

  useEffect(() => {
    VoiceService.initialize().then(success => {
      if (!success) {
        console.warn('Serviço de voz não disponível');
      }
    });
  }, []);

  // Animação de pulsação quando está ouvindo
  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.3,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isListening, pulseAnim]);

  const handlePress = async () => {
    if (isListening) {
      stopListening();
      return;
    }

    try {
      setIsListening(true);
      onListeningChange?.(true);
      setStatusText('Ouvindo...');

      await VoiceService.startVoiceInput(
        handleVoiceResult,
        handleVoiceError,
        timeout
      );

      // Feedback vibratório
      Vibration.vibrate(100);

    } catch (error: any) {
      console.error('Erro ao iniciar voz:', error);
      handleVoiceError(error.message || 'Erro desconhecido');
      stopListening();
    }
  };

  const handleVoiceResult = (command: VoiceCommand) => {
    console.log('Comando reconhecido:', command);
    
    // Feedback de confirmação
    if (command.type === 'number') {
      VoiceService.speak(`Nota ${command.value} confirmada`);
    } else {
      VoiceService.speak('Comando executado');
    }

    Vibration.vibrate(50);
    onCommand(command);
    stopListening();
  };

  const handleVoiceError = (error: string) => {
    console.error('Erro de voz:', error);
    
    // Feedback de erro
    VoiceService.speak('Comando não entendido');
    Vibration.vibrate([0, 100, 50, 100]);
    
    onError?.(error);
    setStatusText(`Erro: ${error}`);
    
    // Limpar status após 2 segundos
    setTimeout(() => setStatusText(''), 2000);
  };

  const stopListening = () => {
    VoiceService.stopVoiceInput();
    setIsListening(false);
    onListeningChange?.(false);
    setStatusText('');
  };

  // Simular comando para demo (remover em produção)
  const simulateCommand = (command: string) => {
    if (isListening) {
      VoiceService.simulateVoiceCommand(command);
    }
  };

  return (
    <View style={[styles.container, style]}>
      {/* Botão principal de voz */}
      <TouchableOpacity 
        style={[
          styles.voiceButton,
          isListening && styles.listeningButton
        ]}
        onPress={handlePress}
        onLongPress={() => {
          // Long press para opções extras
          Alert.alert(
            'Modo Voz',
            'Escolha uma opção:',
            [
              { text: 'Inserir Nota 15', onPress: () => simulateCommand('quinze') },
              { text: 'Próximo Campo', onPress: () => simulateCommand('próximo') },
              { text: 'Corrigir', onPress: () => simulateCommand('corrigir') },
              { text: 'Cancelar', style: 'cancel' },
            ]
          );
        }}
      >
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <Text style={styles.voiceIcon}>
            {isListening ? '🎤' : '🎤'}
          </Text>
        </Animated.View>
        <Text style={[
          styles.voiceText,
          isListening && styles.listeningText
        ]}>
          {isListening ? 'Parar' : 'Voz'}
        </Text>
      </TouchableOpacity>

      {/* Status text */}
      {statusText ? (
        <Text style={styles.statusText}>{statusText}</Text>
      ) : null}

      {/* Dica rápida */}
      {!isListening && (
        <Text style={styles.hintText}>
          Toque para voz • Pressione para opções
        </Text>
      )}

      {/* Painel de controles rápidos (apenas durante escuta) */}
      {isListening && (
        <View style={styles.quickControls}>
          <Text style={styles.controlsTitle}>Comandos Rápidos:</Text>
          <View style={styles.controlButtons}>
            <TouchableOpacity 
              style={styles.controlButton}
              onPress={() => simulateCommand('próximo')}
            >
              <Text style={styles.controlText}>Próximo →</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.controlButton}
              onPress={() => simulateCommand('corrigir')}
            >
              <Text style={styles.controlText}>Corrigir ✏️</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  listeningButton: {
    backgroundColor: COLORS.accent,
    shadowColor: COLORS.accent,
    shadowOpacity: 0.4,
  },
  voiceIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  voiceText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  listeningText: {
    fontWeight: 'bold',
  },
  statusText: {
    marginTop: 8,
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  hintText: {
    marginTop: 8,
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
    opacity: 0.7,
  },
  quickControls: {
    marginTop: 16,
    padding: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  controlsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
    textAlign: 'center',
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  controlButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.primary + '20',
    borderRadius: 6,
    marginHorizontal: 4,
  },
  controlText: {
    fontSize: 10,
    fontWeight: '500',
    color: COLORS.primary,
  },
});