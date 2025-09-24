import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App';
import GradeSheet from '../../components/Grades/GradeSheet';
import { Class, Student } from '../../types';
import { DatabaseService } from '../../services/databases/databaseService';
import { COLORS } from '../../utils/formatters/constants';

type GradeSheetScreenProps = StackScreenProps<RootStackParamList, 'GradeSheet'>;

export default function GradeSheetScreen({ route, navigation }: GradeSheetScreenProps) {
  const { classId } = route.params;
  const [classData, setClassData] = useState<Class | null>(null);

  useEffect(() => {
    // Por enquanto, criar dados mockados
    const mockClass: Class = {
      id: classId,
      name: '7ª Classe A - 1º Trimestre',
      subject: 'Matemática',
      trimester: 1,
      year: 2024,
      weights: { acs: 40, apt: 60 },
      students: Array.from({ length: 15 }, (_, i) => ({
        id: `student-${i}`,
        name: `Aluno ${i + 1}`,
        number: i + 1,
        notes: { 
          acs: [10 + i % 10, 12 + i % 8], 
          apt: [14, 16] 
        },
      })),
      createdAt: new Date(),
    };
    
    setClassData(mockClass);

    // Permitir todas as orientações quando esta tela é montada
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);

    return () => {
      // Desbloquear a orientação quando esta tela é desmontada
      ScreenOrientation.unlockAsync();
    };
  }, [classId]);

  const handleUpdateStudent = (studentId: string, field: string, value: any) => {
    if (!classData) return;

    setClassData(prev => {
      if (!prev) return prev;

      const updatedStudents = prev.students.map(student => {
        if (student.id === studentId) {
          const updatedNotes = { ...student.notes };
          
          if (field.startsWith('acs-')) {
            const index = parseInt(field.split('-')[1]);
            updatedNotes.acs[index] = value;
          } else if (field.startsWith('apt-')) {
            const index = parseInt(field.split('-')[1]);
            updatedNotes.apt[index] = value;
          }
          
          return { ...student, notes: updatedNotes };
        }
        return student;
      });

      return { ...prev, students: updatedStudents };
    });
  };

  const handleSaveClass = async () => {
    if (!classData) return;

    try {
      await DatabaseService.saveClass(classData);
      // Feedback opcional de sucesso
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível salvar as alterações');
    }
  };

  if (!classData) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Carregando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>‹ Voltar</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.classTitle}>{classData.name}</Text>
          <Text style={styles.classSubtitle}>
            {classData.students.length} alunos • {classData.subject}
          </Text>
        </View>
        <TouchableOpacity onPress={handleSaveClass} style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Salvar</Text>
        </TouchableOpacity>
      </View>

      {/* Componente GradeSheet */}
      <GradeSheet
        classData={classData}
        onUpdateStudent={handleUpdateStudent}
        onSaveClass={handleSaveClass}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 60,
    backgroundColor: COLORS.primary,
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    color: COLORS.surface,
    fontSize: 16,
  },
  headerInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  classTitle: {
    color: COLORS.surface,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  classSubtitle: {
    color: COLORS.surface,
    opacity: 0.9,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 2,
  },
  saveButton: {
    padding: 8,
  },
  saveButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '500',
  },
});