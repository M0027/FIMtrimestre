import React, { useState, useEffect, useContext } from 'react';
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
import { StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App';
import { COLORS } from '../../utils/formatters/constants';
import { SecureStorage } from '../../services/secureStorage';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { useFocusEffect } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import PinConfirmationScreen from '../../../src/screens/PinConfirme'; // Import PinConfirmationScreen
import { StackActions } from '@react-navigation/native'; // Make sure StackActions is imported

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

type SchoolDataScreenProps = StackScreenProps<RootStackParamList, 'SchoolData'>;

export default function SchoolDataScreen({ navigation }: SchoolDataScreenProps) {
  const navigate = useNavigation()
  const [schoolName, setSchoolName] = useState('');
  const [teacherName, setTeacherName] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  // Animation shared values
  const headerOpacity = useSharedValue(0);
  const headerTranslateY = useSharedValue(50);
  const formOpacity = useSharedValue(0);
  const formTranslateY = useSharedValue(50);
  const backButtonOpacity = useSharedValue(0);
  const backButtonTranslateY = useSharedValue(50);
  const continueButtonOpacity = useSharedValue(0);
  const continueButtonTranslateY = useSharedValue(50);
  const continueButtonShadowOpacity = useSharedValue(0);

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);
    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      // Reset values before starting animation
      headerOpacity.value = 0;
      headerTranslateY.value = 50;
      formOpacity.value = 0;
      formTranslateY.value = 50;
      backButtonOpacity.value = 0;
      backButtonTranslateY.value = 50;
      continueButtonOpacity.value = 0;
      continueButtonTranslateY.value = 50;
      continueButtonShadowOpacity.value = 0;

      // Entrance animations
      headerOpacity.value = withTiming(1, { duration: 800 });
      headerTranslateY.value = withTiming(0, { duration: 800 });

      formOpacity.value = withDelay(200, withTiming(1, { duration: 1000 }));
      formTranslateY.value = withDelay(200, withTiming(0, { duration: 1000 }));

      backButtonOpacity.value = withDelay(400, withTiming(1, { duration: 1200 }));
      backButtonTranslateY.value = withDelay(400, withTiming(0, { duration: 1200 }));

      continueButtonOpacity.value = withDelay(400, withTiming(1, { duration: 1200 }));
      continueButtonTranslateY.value = withDelay(400, withTiming(0, { duration: 1200 }));
      continueButtonShadowOpacity.value = withDelay(400, withTiming(0.1, { duration: 1200 }));

      return () => {
        // Optional cleanup when screen loses focus
      };
    }, [
      headerOpacity, headerTranslateY,
      formOpacity, formTranslateY,
      backButtonOpacity, backButtonTranslateY,
      continueButtonOpacity, continueButtonTranslateY, continueButtonShadowOpacity
    ])
  );

  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: headerOpacity.value,
      transform: [{ translateY: headerTranslateY.value }],
    };
  });

  const formAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: formOpacity.value,
      transform: [{ translateY: formTranslateY.value }],
    };
  });

  const backButtonAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: backButtonOpacity.value,
      transform: [{ translateY: backButtonTranslateY.value }],
    };
  });

  const continueButtonAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: continueButtonOpacity.value,
      transform: [{ translateY: continueButtonTranslateY.value }],
      shadowOpacity: continueButtonShadowOpacity.value,
    };
  });

  const exitAnimations = (callback: () => void) => {
    headerOpacity.value = withTiming(0, { duration: 400 });
    headerTranslateY.value = withTiming(-50, { duration: 400 });
    formOpacity.value = withTiming(0, { duration: 400 });
    formTranslateY.value = withTiming(-50, { duration: 400 });
    backButtonOpacity.value = withTiming(0, { duration: 400 });
    backButtonTranslateY.value = withTiming(-50, { duration: 400 });
    continueButtonOpacity.value = withTiming(0, { duration: 400 });
    continueButtonTranslateY.value = withTiming(-50, { duration: 400 });
    continueButtonShadowOpacity.value = withTiming(0, { duration: 400 }, () => {
      runOnJS(callback)();
    });
  };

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

    // IMPORTANT: Remove or comment out the SecureStorage.saveSchoolData call from here.
    // It will now be handled in PinConfirmationScreen.
    
    try {
       //Salvar dados de forma segura
      await SecureStorage.saveSchoolData({
        schoolName: schoolName.trim(),
        teacherName: teacherName.trim(),
        pin: pin,
      });

      exitAnimations(() => navigation.navigate({ name: 'TermsConditions' }));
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
      <StatusBar backgroundColor={COLORS.surface} barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <Animated.View style={[styles.header, headerAnimatedStyle]}>
          <Text style={styles.title}>Dados da Escola</Text>
          <Text style={styles.subtitle}>
            Configure suas informações para personalizar a experiência
          </Text>
        </Animated.View>

        {/* Formulário */}
        <Animated.View style={[styles.form, formAnimatedStyle]}>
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
        </Animated.View>

        {/* Botões */}
        <View style={styles.buttonContainer}>
          <AnimatedTouchableOpacity
            style={[styles.backButton, backButtonAnimatedStyle]}
            onPress={() => exitAnimations(() => navigation.goBack())}
          >
            <Text style={styles.backButtonText}>Voltar</Text>
          </AnimatedTouchableOpacity>

          <AnimatedTouchableOpacity
            style={[styles.continueButton, !isFormValid && styles.disabledButton, continueButtonAnimatedStyle]}
            onPress={handleContinue}
            disabled={!isFormValid}
          >
            <Text style={styles.continueButtonText}>Continuar</Text>
            <Text style={styles.continueButtonIcon}>→</Text>
          </AnimatedTouchableOpacity>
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
    borderBottomWidth: 1,
    borderColor: COLORS.textSecondary,
    padding: 14,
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
    shadowColor: '#000', // Manter shadowColor aqui
    // shadowOpacity: 0.1, // REMOVIDO: Agora controlado por Reanimated
    shadowRadius: 4,
    elevation: 3,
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