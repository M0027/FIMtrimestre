import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { StackNavigationProp, StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App';
import { COLORS } from '../../utils/formatters/constants';
import FooterNav from '../../components/Navigation/FooterNav';
import { DatabaseService } from '../../services/databases/databaseService';
import { Class } from '../../types';

const { width } = Dimensions.get('window');

type StatisticsScreenProps = StackScreenProps<RootStackParamList, 'Statistics'>;

interface Statistics {
  totalClasses: number;
  totalStudents: number;
  averageApproval: number;
  topPerformingClass?: string;
  recentActivity: string;
}

export default function StatisticsScreen({ navigation }: StatisticsScreenProps) {
  const [statistics, setStatistics] = useState<Statistics>({
    totalClasses: 0,
    totalStudents: 0,
    averageApproval: 0,
    recentActivity: 'Nenhuma atividade recente',
  });
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'all'>('all');

  useEffect(() => {
    loadStatistics();

    // Permitir todas as orientações quando esta tela é montada
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);

    return () => {
      // Desbloquear a orientação quando esta tela é desmontada
      ScreenOrientation.unlockAsync();
    };
  }, [selectedPeriod]);

  const loadStatistics = async () => {
    try {
      // Carregar dados mockados por enquanto
      const mockClasses: Class[] = [
        {
          id: '1',
          name: '7ª Classe A - 1º Trimestre',
          subject: 'Matemática',
          trimester: 1,
          year: 2024,
          weights: { acs: 40, apt: 60 },
          students: Array.from({ length: 25 }, (_, i) => ({
            id: `student-${i}`,
            name: `Aluno ${i + 1}`,
            number: i + 1,
            notes: {
              acs: [10 + i % 11, 12 + i % 9],
              apt: [14, 16],
            },
          })),
          createdAt: new Date(),
        },
        {
          id: '2',
          name: '8ª Classe B - 2º Trimestre',
          subject: 'Português',
          trimester: 2,
          year: 2024,
          weights: { acs: 30, apt: 70 },
          students: Array.from({ length: 30 }, (_, i) => ({
            id: `student-${i}-2`,
            name: `Aluno ${i + 1}`,
            number: i + 1,
            notes: {
              acs: [12 + i % 8, 11 + i % 10],
              apt: [15, 17],
            },
          })),
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 dias atrás
        },
      ];

      setClasses(mockClasses);

      // Calcular estatísticas
      const totalStudents = mockClasses.reduce((sum, cls) => sum + cls.students.length, 0);
      
      // Calcular taxa de aprovação média
      let totalApproval = 0;
      let classCount = 0;

      mockClasses.forEach(cls => {
        const approved = cls.students.filter(student => {
          const averages = calculateAverages(student, cls.weights);
          return averages.status === 'aprovado';
        }).length;
        
        if (cls.students.length > 0) {
          totalApproval += (approved / cls.students.length) * 100;
          classCount++;
        }
      });

      const averageApproval = classCount > 0 ? totalApproval / classCount : 0;

      setStatistics({
        totalClasses: mockClasses.length,
        totalStudents,
        averageApproval,
        topPerformingClass: mockClasses[0]?.name,
        recentActivity: `Última atualização: ${new Date().toLocaleDateString('pt-MZ')}`,
      });

    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
    }
  };

  const calculateAverages = (student: any, weights: any) => {
    const acsNotes = student.notes.acs.filter((n: number) => n != null);
    const aptNotes = student.notes.apt.filter((n: number) => n != null);
    
    const mediaACS = acsNotes.length > 0 ? acsNotes.reduce((a: number, b: number) => a + b, 0) / acsNotes.length : 0;
    const mediaAPT = aptNotes.length > 0 ? aptNotes.reduce((a: number, b: number) => a + b, 0) / aptNotes.length : 0;
    
    const mediaTrimestral = (mediaACS * weights.acs / 100) + (mediaAPT * weights.apt / 100);
    
    let status: 'aprovado' | 'reprovado' | 'transicao' = 'reprovado';
    if (mediaTrimestral >= 10) status = 'aprovado';
    else if (mediaTrimestral >= 9.5) status = 'transicao';
    
    return { mediaACS, mediaAPT, mediaTrimestral, status };
  };

  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 80) return COLORS.success;
    if (percentage >= 60) return COLORS.warning;
    return COLORS.error;
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Estatísticas</Text>
        <Text style={styles.subtitle}>Visão geral do seu desempenho</Text>
        
        {/* Filtros de Período */}
        <View style={styles.periodFilter}>
          <TouchableOpacity 
            style={[styles.periodButton, selectedPeriod === 'week' && styles.periodButtonActive]}
            onPress={() => setSelectedPeriod('week')}
          >
            <Text style={[styles.periodText, selectedPeriod === 'week' && styles.periodTextActive]}>
              Semana
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.periodButton, selectedPeriod === 'month' && styles.periodButtonActive]}
            onPress={() => setSelectedPeriod('month')}
          >
            <Text style={[styles.periodText, selectedPeriod === 'month' && styles.periodTextActive]}>
              Mês
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.periodButton, selectedPeriod === 'all' && styles.periodButtonActive]}
            onPress={() => setSelectedPeriod('all')}
          >
            <Text style={[styles.periodText, selectedPeriod === 'all' && styles.periodTextActive]}>
              Todos
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cartões de Estatísticas */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statistics.totalClasses}</Text>
            <Text style={styles.statLabel}>Turmas</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statistics.totalStudents}</Text>
            <Text style={styles.statLabel}>Alunos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: getPerformanceColor(statistics.averageApproval) }]}>
              {statistics.averageApproval.toFixed(1)}%
            </Text>
            <Text style={styles.statLabel}>Aprovação</Text>
          </View>
        </View>

        {/* Gráfico de Aprovação Simulado */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📈 Taxa de Aprovação por Turma</Text>
          {classes.map((classItem, index) => {
            const approved = classItem.students.filter(student => {
              const averages = calculateAverages(student, classItem.weights);
              return averages.status === 'aprovado';
            }).length;
            
            const approvalRate = (approved / classItem.students.length) * 100;
            
            return (
              <View key={classItem.id} style={styles.classStats}>
                <View style={styles.classHeader}>
                  <Text style={styles.className} numberOfLines={1}>{classItem.name}</Text>
                  <Text style={[styles.approvalRate, { color: getPerformanceColor(approvalRate) }]}>
                    {approvalRate.toFixed(1)}%
                  </Text>
                </View>
                <View style={styles.progressBar}>
                  <View 
                    style={[
                      styles.progressFill,
                      { 
                        width: `${approvalRate}%`,
                        backgroundColor: getPerformanceColor(approvalRate)
                      }
                    ]} 
                  />
                </View>
                <Text style={styles.classDetails}>
                  {approved} aprovados • {classItem.students.length - approved} não aprovados
                </Text>
              </View>
            );
          })}
        </View>

        {/* Estatísticas Detalhadas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Resumo Detalhado</Text>
          
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Turma com Melhor Desempenho:</Text>
            <Text style={styles.detailValue}>{statistics.topPerformingClass || 'N/A'}</Text>
          </View>
          
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Total de Avaliações Calculadas:</Text>
            <Text style={styles.detailValue}>
              {classes.reduce((sum, cls) => sum + cls.students.length * 4, 0)}
            </Text>
          </View>
          
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Atividade Recente:</Text>
            <Text style={styles.detailValue}>{statistics.recentActivity}</Text>
          </View>
        </View>

        {/* Ações Rápidas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🚀 Ações Rápidas</Text>
          
          <TouchableOpacity style={styles.actionButton}>
            <Text style={styles.actionButtonText}>Exportar Relatório</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.actionButton, styles.secondaryAction]}>
            <Text style={styles.secondaryActionText}>Compartilhar Estatísticas</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Footer Navigation */}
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
    backgroundColor: COLORS.primary,
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.surface,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.surface,
    opacity: 0.9,
    marginBottom: 16,
  },
  periodFilter: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface + '20',
    borderRadius: 8,
    padding: 4,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  periodButtonActive: {
    backgroundColor: COLORS.surface,
  },
  periodText: {
    color: COLORS.surface + '80',
    fontSize: 14,
    fontWeight: '500',
  },
  periodTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  section: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  classStats: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  className: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    flex: 1,
    marginRight: 12,
  },
  approvalRate: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  classDetails: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.textPrimary,
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  actionButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryAction: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  secondaryActionText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});