import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { useTheme } from '@react-navigation/native'; // Or your custom ThemeContext

interface PinInputProps {
  value: string;
  onChangeText: (text: string) => void;
  pinLength?: number; // Optional prop for custom PIN length
}

const PinInput: React.FC<PinInputProps> = ({ value, onChangeText, pinLength = 4 }) => {
  const { colors } = useTheme(); // Assuming you're using React Navigation's theme or similar

  const inputRefs = Array(pinLength)
    .fill(0)
    .map((_, i) => React.createRef<TextInput>());

  const handleChange = (text: string, index: number) => {
    // Only allow numbers
    const cleanedText = text.replace(/[^0-9]/g, '');

    const newPin = value.split('');
    newPin[index] = cleanedText;
    onChangeText(newPin.join(''));

    // Auto-focus to the next input field
    if (cleanedText && index < pinLength - 1) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && value[index] === '' && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {Array(pinLength).fill(0).map((_, index) => (
        <TextInput
          key={index}
          ref={inputRefs[index]}
          style={[
            styles.pinCell,
            {
              borderColor: colors.border,
              color: colors.text,
              backgroundColor: colors.card,
            },
          ]}
          value={value[index] || ''}
          onChangeText={(text) => handleChange(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          keyboardType="number-pad"
          maxLength={1}
          caretHidden={true}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20,
  },
  pinCell: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 24,
    marginHorizontal: 5,
  },
});

export default PinInput;