import React, { useContext } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle } from 'react-native';
import { ThemeContext, useTheme } from '../../context/Them'; // Assuming you have a ThemeContext

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle; // Added style prop for animated components
}

const CustomButton: React.FC<CustomButtonProps> = ({ title, onPress, loading, disabled, style}) => {
  const { theme } = useTheme(); // Use theme context for styling

  const buttonStyles = [
    styles.button,
    { backgroundColor: theme.primary },
    (disabled || loading) && styles.disabledButton,
    style, // Apply the passed style prop last
  ];

  const textStyles = [
    styles.buttonText,
    { color: theme.buttonText },
  ];

  return (
    <TouchableOpacity
      style={buttonStyles}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator color={theme.buttonText} />
      ) : (
        <Text style={textStyles}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: '80%',
    marginTop: 20,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  disabledButton: {
    opacity: 0.6,
  },
});

export default CustomButton;