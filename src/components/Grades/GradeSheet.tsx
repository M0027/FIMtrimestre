import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Vibration,
} from 'react-native';
import { Student, Class } from '../../types';
import { COLORS, GRID_CONFIG } from '../../utils/formatters/constants';
import VoiceButton from '../Voice/VoiceButton';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { VoiceService } from '../../services/voiceService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface GradeSheetProps {
  classData: Class;
  onUpdateStudent: (studentId: string, field: string, value: any) => void;
  onSaveClass: () => void;
}

export default function GradeSheet({ classData, onUpdateStudent, onSaveClass }: GradeSheetProps) {
  const [activeCell, setActiveCell] = useState<{ studentId: string; field: string } | null>(null);
  const [voiceActiveStudent, setVoiceActiveStudent] = useState<string | null>(null);

  // Hook de voz para a grade
  const {
    isListening,
    startListening,
    stopListening,
    lastCommand,
    error,
  } = useVoiceInput({
    onNumberInput: (value) => {
      if (activeCell) {
        handleVoiceNumberInput(value);
      }
    },
    onNavigation: (command) => {
      handleVoiceNavigation(command);
    },
    autoAdvance: true,
  });


   // Processar entrada de número por voz
   const handleVoiceNumberInput = (value: number) => {
    if (!activeCell) return;

    const { studentId, field } = activeCell;
    onUpdateStudent(studentId, field, value);
    Vibration.vibrate(50);
  };


   // Processar navegação por voz
   const handleVoiceNavigation = (command: string) => {
    switch (command) {
      case 'next':
        moveToNextCell();
        break;
      case 'previous':
        moveToPreviousCell();
        break;
      case 'correct':
        if (activeCell) {
          onUpdateStudent(activeCell.studentId, activeCell.field, 0);
        }
        break;
      case 'confirm':
        onSaveClass();
        VoiceService.speak('Dados salvos com sucesso');
        break;
    }
  };

    // Navegar para próxima célula
    const moveToNextCell = () => {
        if (!activeCell) return;
    
        const currentStudentIndex = classData.students.findIndex(s => s.id === activeCell.studentId);
        const fields = ['acs-0', 'acs-1', 'apt-0', 'apt-1'];
        const currentFieldIndex = fields.indexOf(activeCell.field);
    
        let nextStudentIndex = currentStudentIndex;
        let nextFieldIndex = currentFieldIndex + 1;
    
        if (nextFieldIndex >= fields.length) {
          nextFieldIndex = 0;
          nextStudentIndex++;
        }
    
        if (nextStudentIndex < classData.students.length) {
          const nextStudent = classData.students[nextStudentIndex];
          setActiveCell({
            studentId: nextStudent.id,
            field: fields[nextFieldIndex]
          });
          VoiceService.speak(`Aluno ${nextStudentIndex + 1}, nota ${fields[nextFieldIndex].includes('acs') ? 'ACS' : 'APT'}`);
        } else {
          VoiceService.speak('Fim da lista');
          setActiveCell(null);
        }
      };

      // Navegar para célula anterior
  const moveToPreviousCell = () => {
    if (!activeCell) return;

    const currentStudentIndex = classData.students.findIndex(s => s.id === activeCell.studentId);
    const fields = ['acs-0', 'acs-1', 'apt-0', 'apt-1'];
    const currentFieldIndex = fields.indexOf(activeCell.field);

    let prevStudentIndex = currentStudentIndex;
    let prevFieldIndex = currentFieldIndex - 1;

    if (prevFieldIndex < 0) {
      prevFieldIndex = fields.length - 1;
      prevStudentIndex--;
    }

    if (prevStudentIndex >= 0) {
      const prevStudent = classData.students[prevStudentIndex];
      setActiveCell({
        studentId: prevStudent.id,
        field: fields[prevFieldIndex]
      });
      VoiceService.speak(`Aluno ${prevStudentIndex + 1}, nota ${fields[prevFieldIndex].includes('acs') ? 'ACS' : 'APT'}`);
    }
  };

  // Ativar modo voz para célula específica
  const activateVoiceForCell = (studentId: string, field: string) => {
    setActiveCell({ studentId, field });
    
    const studentIndex = classData.students.findIndex(s => s.id === studentId) + 1;
    const fieldType = field.includes('acs') ? 'ACS' : 'APT';
    const fieldNumber = parseInt(field.split('-')[1]) + 1;
    
    VoiceService.speak(`Aluno ${studentIndex}, ${fieldType} ${fieldNumber}. Diga a nota`);
    startListening();
  };


    // Adicionar VoiceButton no header da grade
    // const renderHeader = useCallback(() => (
    //     <View style={styles.headerRow}>
    //       {/* Coluna fixa com botão de voz */}
    //       <View style={[styles.fixedColumn, styles.headerCell]}>
    //         <Text style={styles.headerText}>Aluno</Text>
    //         <VoiceButton
    //           onCommand={(command) => {
    //             // O comando será processado pelo hook useVoiceInput
    //           }}
    //           onError={(error) => {
    //             console.error('Erro de voz:', error);
    //           }}
    //           onListeningChange={(listening) => {
    //             if (!listening && activeCell) {
    //               setActiveCell(null);
    //             }
    //           }}
    //           style={styles.voiceButton}
    //         />
    //       </View>
    
    //       {/* Resto do header mantido igual */}
    //       <ScrollView horizontal showsHorizontalScrollIndicator={false}>
    //         <View style={styles.scrollableHeader}>
    //           {/* ... código anterior do header */}
    //         </View>
    //       </ScrollView>
    //     </View>
    //   ), [activeCell, classData.weights]);
    


  // Calcular médias em tempo real
  const calculateAverages = useCallback((student: Student) => {
    const acsNotes = student.notes.acs.filter(n => n != null);
    const aptNotes = student.notes.apt.filter(n => n != null);
    
    const mediaACS = acsNotes.length > 0 ? acsNotes.reduce((a, b) => a + b, 0) / acsNotes.length : 0;
    const mediaAPT = aptNotes.length > 0 ? aptNotes.reduce((a, b) => a + b, 0) / aptNotes.length : 0;
    
    const mediaTrimestral = (mediaACS * classData.weights.acs / 100) + (mediaAPT * classData.weights.apt / 100);
    
    let status: 'aprovado' | 'reprovado' | 'transicao' = 'reprovado';
    if (mediaTrimestral >= 10) status = 'aprovado';
    else if (mediaTrimestral >= 9.5) status = 'transicao';
    
    return { mediaACS, mediaAPT, mediaTrimestral, status };
  }, [classData.weights]);

  // Dados optimizados para a FlatList
  const optimizedStudents = useMemo(() => {
    return classData.students.map(student => {
      const averages = calculateAverages(student);
      return { ...student, ...averages };
    });
  }, [classData.students, calculateAverages]);

  // Renderizar cada linha de aluno
  const renderStudentRow = useCallback(({ item: student, index }: { item: any; index: number }) => {

    const isVoiceActive = activeCell?.studentId === student.id && isListening;

    const getStatusColor = (status: string) => {
      switch (status) {
        case 'aprovado': return COLORS.success;
        case 'transicao': return COLORS.warning;
        default: return COLORS.error;
      }
    };

    const getStatusText = (status: string) => {
      switch (status) {
        case 'aprovado': return '✅';
        case 'transicao': return '⚠️';
        default: return '❌';
      }
    };

    return (
        <View style={[styles.row, isVoiceActive && styles.voiceActiveRow]}>
        {/* Coluna FIXA - Nome do Aluno */}
        <View style={[styles.fixedColumn, styles.studentNameCell]}>
          <Text style={styles.studentName} numberOfLines={1}>
            {student.name}
          </Text>
        </View>

        {/* Colunas com SCROLL horizontal */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.scrollableColumns}>
            {/* ACS */}
            <View style={styles.notesSection}>
              {[0, 1].map((_, noteIndex) => (
                <TouchableOpacity
                  key={noteIndex}
                  style={[
                    styles.noteCell,
                    activeCell?.studentId === student.id && activeCell?.field === `acs-${noteIndex}` && styles.activeCell
                  ]}
                  onPress={() => setActiveCell({ studentId: student.id, field: `acs-${noteIndex}` })}
                >
                  <TextInput
                    style={styles.noteInput}
                    value={student.notes.acs[noteIndex]?.toString() || ''}
                    placeholder="--"
                    keyboardType="decimal-pad"
                    maxLength={4}
                    onChangeText={(value) => {
                      const numValue = value ? Math.min(20, Math.max(0, parseFloat(value.replace(',', '.')) || 0)) : 0;
                      onUpdateStudent(student.id, `acs-${noteIndex}`, numValue);
                    }}
                    onBlur={onSaveClass}
                  />
                </TouchableOpacity>
              ))}
              <View style={styles.averageCell}>
                <Text style={styles.averageText}>
                  {student.mediaACS?.toFixed(1) || '--'}
                </Text>
              </View>
            </View>

            {/* APT */}
            <View style={styles.notesSection}>
              {[0, 1].map((_, noteIndex) => (
                <TouchableOpacity
                  key={noteIndex}
                  style={[
                    styles.noteCell,
                    activeCell?.studentId === student.id && activeCell?.field === `apt-${noteIndex}` && styles.activeCell
                  ]}
                  onPress={() => setActiveCell({ studentId: student.id, field: `apt-${noteIndex}` })}
                >
                  <TextInput
                    style={styles.noteInput}
                    value={student.notes.apt[noteIndex]?.toString() || ''}
                    placeholder="--"
                    keyboardType="decimal-pad"
                    maxLength={4}
                    onChangeText={(value) => {
                      const numValue = value ? Math.min(20, Math.max(0, parseFloat(value.replace(',', '.')) || 0)) : 0;
                      onUpdateStudent(student.id, `apt-${noteIndex}`, numValue);
                    }}
                    onBlur={onSaveClass}
                  />
                </TouchableOpacity>
              ))}
              <View style={styles.averageCell}>
                <Text style={styles.averageText}>
                  {student.mediaAPT?.toFixed(1) || '--'}
                </Text>
              </View>
            </View>

            {/* Média Final e Status */}
            <View style={styles.finalSection}>
              <View style={[styles.finalCell, { backgroundColor: getStatusColor(student.status) + '20' }]}>
                <Text style={[styles.finalText, { color: getStatusColor(student.status) }]}>
                  {student.mediaTrimestral?.toFixed(1) || '--'}
                </Text>
              </View>
              <View style={styles.statusCell}>
                <Text style={styles.statusText}>
                  {getStatusText(student.status)}
                </Text>
              </View>
            </View>
          </View>
        </ScrollView>
         {/* Adicionar indicador de voz ativa */}
         {isVoiceActive && (
          <View style={styles.voiceIndicator}>
            <Text style={styles.voiceIndicatorText}>🎤 Ouvindo...</Text>
          </View>
        )}
      </View>
    );
  }, [activeCell, onUpdateStudent, onSaveClass]);

  // Renderizar header das colunas
  const renderHeader = useCallback(() => (
    <View style={styles.headerRow}>
      {/* Cabeçalho coluna fixa */}
      <View style={[styles.fixedColumn, styles.headerCell]}>
        <Text style={styles.headerText}>Aluno</Text>

        <VoiceButton
          onCommand={(command) => {
            // O comando será processado pelo hook useVoiceInput
          }}
          onError={(error) => {
            console.error('Erro de voz:', error);
          }}
          onListeningChange={(listening) => {
            if (!listening && activeCell) {
              setActiveCell(null);
            }
          }}
          style={styles.voiceButton}
        />
      </View>

      {/* Cabeçalho colunas scrolláveis */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.scrollableHeader}>
          <View style={styles.notesSection}>
            <Text style={styles.sectionHeader}>ACS ({classData.weights.acs}%)</Text>
            <View style={styles.notesHeader}>
              <Text style={styles.columnHeader}>ACS 1</Text>
              <Text style={styles.columnHeader}>ACS 2</Text>
              <Text style={styles.columnHeader}>Média</Text>
            </View>
          </View>

          <View style={styles.notesSection}>
            <Text style={styles.sectionHeader}>APT ({classData.weights.apt}%)</Text>
            <View style={styles.notesHeader}>
              <Text style={styles.columnHeader}>APT 1</Text>
              <Text style={styles.columnHeader}>APT 2</Text>
              <Text style={styles.columnHeader}>Média</Text>
            </View>
          </View>

          <View style={styles.finalSection}>
            <Text style={styles.sectionHeader}>Final</Text>
            <View style={styles.finalHeader}>
              <Text style={styles.columnHeader}>Média</Text>
              <Text style={styles.columnHeader}>Status</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  ), [classData.weights, activeCell]);

  return (
    <View style={styles.container}>
      {/* Header da planilha */}
      {renderHeader()}

       {/* Indicador de status de voz */}
       {isListening && (
        <View style={styles.voiceStatusBar}>
          <Text style={styles.voiceStatusText}>
            🎤 Modo voz ativo - {activeCell ? `Editando aluno ${classData.students.findIndex(s => s.id === activeCell.studentId) + 1}` : 'Selecione uma célula'}
          </Text>
          <TouchableOpacity onPress={stopListening} style={styles.stopVoiceButton}>
            <Text style={styles.stopVoiceText}>Parar</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Lista de alunos - VIRTUALIZADA */}
      <FlatList
        data={optimizedStudents}
        renderItem={renderStudentRow}
        keyExtractor={(item) => item.id}
        initialNumToRender={10}
        maxToRenderPerBatch={5}
        windowSize={5}
        getItemLayout={(data, index) => ({
          length: GRID_CONFIG.rowHeight,
          offset: GRID_CONFIG.rowHeight * index,
          index,
        })}
        style={styles.studentsList}
      />

      {/* Estatísticas rápidas */}
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>
          {optimizedStudents.filter(s => s.status === 'aprovado').length} ✅ | 
          {optimizedStudents.filter(s => s.status === 'transicao').length} ⚠️ | 
          {optimizedStudents.filter(s => s.status === 'reprovado').length} ❌
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    borderBottomWidth: 1,
    borderBottomColor: '#cbd5e1',
  },
  fixedColumn: {
    width: GRID_CONFIG.fixedColumnWidth,
  },
  headerCell: {
    padding: 12,
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
  },
  headerText: {
    color: COLORS.surface,
    fontWeight: '600',
    fontSize: 14,
  },
  scrollableHeader: {
    flexDirection: 'row',
  },
  notesSection: {
    flexDirection: 'column',
    marginRight: 8,
  },
  sectionHeader: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 4,
  },
  notesHeader: {
    flexDirection: 'row',
  },
  columnHeader: {
    width: GRID_CONFIG.scrollColumnWidth,
    color: COLORS.surface,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 8,
  },
  finalSection: {
    flexDirection: 'column',
  },
  finalHeader: {
    flexDirection: 'row',
  },
  row: {
    flexDirection: 'row',
    height: GRID_CONFIG.rowHeight,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  studentNameCell: {
    padding: 8,
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  studentName: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  scrollableColumns: {
    flexDirection: 'row',
  },
  noteCell: {
    width: GRID_CONFIG.scrollColumnWidth,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  activeCell: {
    backgroundColor: '#e0f2fe',
  },
  noteInput: {
    width: '100%',
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  averageCell: {
    width: GRID_CONFIG.scrollColumnWidth,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  averageText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  finalCell: {
    width: GRID_CONFIG.scrollColumnWidth,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    margin: 2,
  },
  finalText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusCell: {
    width: GRID_CONFIG.scrollColumnWidth,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
  },
  studentsList: {
    flex: 1,
  },
  statsBar: {
    padding: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  statsText: {
    textAlign: 'center',
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  voiceButton: {
    marginTop: 8,
  },
  voiceActiveRow: {
    backgroundColor: '#e0f2fe',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  voiceIndicator: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  voiceIndicatorText: {
    fontSize: 10,
    color: COLORS.surface,
    fontWeight: '600',
  },
  voiceStatusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.primary,
    padding: 12,
    paddingHorizontal: 16,
  },
  voiceStatusText: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: '500',
  },
  stopVoiceButton: {
    backgroundColor: COLORS.surface + '40',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  stopVoiceText: {
    color: COLORS.surface,
    fontSize: 12,
    fontWeight: '600',
  },
});