import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App';
import { COLORS } from '../../utils/formatters/constants';
import { DatabaseService } from '../../services/databases/databaseService';
import { Class } from '../../types';
import FooterNav from '../../components/Navigation/FooterNav';

type HomeScreenProps = StackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const [classes, setClasses] = useState<Class[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadClasses();

    // Bloquear a orientação para retrato quando a Home é montada
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);

    return () => {
      // Desbloquear a orientação quando a Home é desmontada
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const loadClasses = async () => {
    setIsLoading(true);
    try {
      const savedClasses = await DatabaseService.loadClasses();
      setClasses(savedClasses);
    } catch (error) {
      console.error('Erro ao carregar turmas:', error);
      Alert.alert('Erro', 'Não foi possível carregar as turmas.');
    } finally {
      setIsLoading(false);
    }
  };

  const createNewClass = () => {
    // Criar uma turma padrão rapidamente
    const newClass: Class = {
      id: Date.now().toString(),
      name: `Turma ${classes.length + 1}`,
      subject: 'Matemática',
      trimester: 1,
      year: new Date().getFullYear(),
      weights: { acs: 40, apt: 60 },
      students: Array.from({ length: 10 }, (_, i) => ({
        id: `student-${i}`,
        name: `Aluno ${i + 1}`,
        number: i + 1,
        notes: { acs: [], apt: [] },
      })),
      createdAt: new Date(),
    };

    // Navegar diretamente para a planilha
    navigation.navigate('GradeSheet', { classId: newClass.id });
  };

  const openClass = (classId: string) => {
    navigation.navigate('GradeSheet', { classId });
  };

  const deleteClass = (classId: string) => {
    Alert.alert(
      'Confirmar exclusão',
      'Tem certeza que deseja excluir esta turma?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: () => {
            // Implementar exclusão depois
            setClasses(classes.filter(c => c.id !== classId));
          }
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Minhas Turmas</Text>
        <TouchableOpacity style={styles.addButton} onPress={createNewClass}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de turmas existentes */}
      <ScrollView style={styles.classesList}>
        {isLoading ? (
          <Text style={styles.loadingText}>Carregando...</Text>
        ) : classes.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>
              Nenhuma turma criada ainda.{'\n'}
              Clique em "Criar Nova Turma" para começar!
            </Text>
            <TouchableOpacity style={styles.createButton} onPress={createNewClass}>
              <Text style={styles.createButtonText}>Criar Nova Turma</Text>
            </TouchableOpacity>
          </View>
        ) : (
          classes.map((classItem) => (
            <TouchableOpacity
              key={classItem.id}
              style={styles.classCard}
              onPress={() => openClass(classItem.id)}
              onLongPress={() => deleteClass(classItem.id)}
            >
              <View style={styles.classInfo}>
                <Text style={styles.className}>{classItem.name}</Text>
                <Text style={styles.classDetails}>
                  {classItem.students.length} alunos • {classItem.subject}
                </Text>
                <Text style={styles.classDetails}>
                  {classItem.trimester}º Trimestre {classItem.year}
                </Text>
              </View>
              <View style={styles.classArrow}>
                <Text>›</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Footer com estatísticas rápidas */}
      {classes.length > 0 && (
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            {classes.length} turma{classes.length !== 1 ? 's' : ''} •{' '}
            {classes.reduce((total, c) => total + c.students.length, 0)} alunos
          </Text>
        </View>
      )}
      <FooterNav />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: COLORS.surface,
    fontSize: 24,
    fontWeight: 'bold',
  },
  classesList: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 50,
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  emptyStateText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  createButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  createButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  classCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  classDetails: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  classArrow: {
    paddingLeft: 10,
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    backgroundColor: COLORS.surface,
  },
  footerText: {
    textAlign: 'center',
    color: COLORS.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
});