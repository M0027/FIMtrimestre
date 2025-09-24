import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { COLORS } from '../../utils/formatters/constants';

const { width } = Dimensions.get('window');

type RootStackParamList = {
  Home: undefined;
  Settings: undefined;
  Statistics: undefined;
  Help: undefined;
};

type FooterNavNavigationProp = StackNavigationProp<RootStackParamList>;

export default function FooterNav() {
  const navigation = useNavigation<FooterNavNavigationProp>();
  const route = useRoute();

  const navItems = [
    {
      id: 'home',
      label: 'Início',
      icon: '🏠',
      route: 'Home' as keyof RootStackParamList,
    },
    {
      id: 'statistics',
      label: 'Estatísticas',
      icon: '📊',
      route: 'Statistics' as keyof RootStackParamList,
    },
    {
      id: 'settings',
      label: 'Definições',
      icon: '⚙️',
      route: 'Settings' as keyof RootStackParamList,
    },
    {
      id: 'help',
      label: 'Ajuda',
      icon: '❓',
      route: 'Help' as keyof RootStackParamList,
    },
  ];

  const isActive = (routeName: keyof RootStackParamList) => {
    return route.name === routeName;
  };

  return (
    <View style={styles.container}>
      {navItems.map((item) => (
        <TouchableOpacity
          key={item.id}
          style={[styles.navItem, isActive(item.route) && styles.activeNavItem]}
          onPress={() => navigation.navigate(item.route)}
        >
          <Text style={[styles.icon, isActive(item.route) && styles.activeIcon]}>
            {item.icon}
          </Text>
          <Text style={[styles.label, isActive(item.route) && styles.activeLabel]}>
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingVertical: 8,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  activeNavItem: {
    backgroundColor: COLORS.primary + '15', // 15% de opacidade
  },
  icon: {
    fontSize: 20,
    marginBottom: 4,
    color: COLORS.textSecondary,
  },
  activeIcon: {
    color: COLORS.primary,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  activeLabel: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});