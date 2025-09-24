import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  StatusBar,
  Dimensions,
} from 'react-native';
import { StackNavigationProp, StackScreenProps } from '@react-navigation/stack';
import * as ScreenOrientation from 'expo-screen-orientation';
import { RootStackParamList } from '../../../App';
import { COLORS } from '../../utils/formatters/constants';
import FooterNav from '../../components/Navigation/FooterNav';

const { width } = Dimensions.get('window');

type HelpScreenProps = StackScreenProps<RootStackParamList, 'Help'>;

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  isExpanded: boolean;
}

export default function HelpScreen({ navigation }: HelpScreenProps) {
  const [faqs, setFaqs] = useState<FAQItem[]>([
    {
      id: '1',
      question: 'Como criar uma nova turma?',
      answer: 'Na tela inicial, clique em "Nova Turma". Digite o nome da turma, selecione a disciplina e o trimestre. O sistema criará automaticamente uma lista de alunos que você pode personalizar depois.',
      isExpanded: false,
    },
    {
      id: '2',
      question: 'Como inserir notas usando voz?',
      answer: 'Ative o "Modo Voz" nas Configurações. Na planilha de notas, toque no ícone do microfone e digite as notas como: "quinze, próximo, doze, próximo". O app reconhecerá os números e navegará automaticamente.',
      isExpanded: false,
    },
    {
      id: '3',
      question: 'Como configurar os pesos das avaliações?',
      answer: 'Vá em "Definições" → "Pesos das Avaliações". Defina a percentagem para ACS e APT. A soma deve ser 100%. Os pesos serão aplicados automaticamente em todas as turmas.',
      isExpanded: false,
    },
    {
      id: '4',
      question: 'Os dados ficam armazenados onde?',
      answer: 'Todos os dados ficam armazenados localmente no seu dispositivo. Não enviamos informações para servidores externos. Use o PIN para proteger seus dados.',
      isExpanded: false,
    },
    {
      id: '5',
      question: 'Como exportar os resultados?',
      answer: 'Na tela de estatísticas, use o botão "Exportar Relatório" para gerar um arquivo PDF ou compartilhar via WhatsApp/email diretamente do app.',
      isExpanded: false,
    },
    {
      id: '6',
      question: 'Esqueci meu PIN, o que fazer?',
      answer: 'Infelizmente, por questões de segurança, o PIN não pode ser recuperado. Você precisará reiniciar o aplicativo nas Configurações, o que apagará todos os dados anteriores.',
      isExpanded: false,
    },
  ]);

  const [activeSection, setActiveSection] = useState<'faq' | 'contact' | 'tutorials'>('faq');

  useEffect(() => {
    // Permitir todas as orientações quando esta tela é montada
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.ALL);

    return () => {
      // Desbloquear a orientação quando esta tela é desmontada
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const toggleFAQ = (id: string) => {
    setFaqs(faqs.map(item => 
      item.id === id 
        ? { ...item, isExpanded: !item.isExpanded }
        : { ...item, isExpanded: false }
    ));
  };

  const contactSupport = () => {
    Linking.openURL('mailto:support@fimtrimestre.app?subject=Ajuda - FimTrimestre');
  };

  const openWhatsApp = () => {
    Linking.openURL('https://wa.me/258840000000?text=Preciso de ajuda com o app FimTrimestre');
  };

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Central de Ajuda</Text>
        <Text style={styles.subtitle}>Encontre respostas para suas dúvidas</Text>
      </View>

      {/* Navegação entre seções */}
      <View style={styles.sectionNav}>
        <TouchableOpacity 
          style={[styles.sectionButton, activeSection === 'faq' && styles.sectionButtonActive]}
          onPress={() => setActiveSection('faq')}
        >
          <Text style={[styles.sectionText, activeSection === 'faq' && styles.sectionTextActive]}>
            ❓ FAQ
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.sectionButton, activeSection === 'contact' && styles.sectionButtonActive]}
          onPress={() => setActiveSection('contact')}
        >
          <Text style={[styles.sectionText, activeSection === 'contact' && styles.sectionTextActive]}>
            📞 Contato
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.sectionButton, activeSection === 'tutorials' && styles.sectionButtonActive]}
          onPress={() => setActiveSection('tutorials')}
        >
          <Text style={[styles.sectionText, activeSection === 'tutorials' && styles.sectionTextActive]}>
            🎬 Tutoriais
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeSection === 'faq' && (
          <View style={styles.sectionContent}>
            <Text style={styles.sectionTitle}>Perguntas Frequentes</Text>
            {faqs.map((faq) => (
              <View key={faq.id} style={styles.faqItem}>
                <TouchableOpacity 
                  style={styles.faqQuestion}
                  onPress={() => toggleFAQ(faq.id)}
                >
                  <Text style={styles.faqQuestionText}>{faq.question}</Text>
                  <Text style={styles.faqIcon}>
                    {faq.isExpanded ? '▲' : '▼'}
                  </Text>
                </TouchableOpacity>
                {faq.isExpanded && (
                  <View style={styles.faqAnswer}>
                    <Text style={styles.faqAnswerText}>{faq.answer}</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {activeSection === 'contact' && (
          <View style={styles.sectionContent}>
            <Text style={styles.sectionTitle}>Entre em Contato</Text>
            
            <View style={styles.contactCard}>
              <Text style={styles.contactTitle}>📧 Email de Suporte</Text>
              <Text style={styles.contactDescription}>
                Envie suas dúvidas detalhadas para nossa equipe de suporte
              </Text>
              <TouchableOpacity style={styles.contactButton} onPress={contactSupport}>
                <Text style={styles.contactButtonText}>Enviar Email</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.contactCard}>
              <Text style={styles.contactTitle}>💬 WhatsApp</Text>
              <Text style={styles.contactDescription}>
                Suporte rápido via WhatsApp durante o horário comercial
              </Text>
              <TouchableOpacity style={[styles.contactButton, styles.whatsappButton]} onPress={openWhatsApp}>
                <Text style={styles.contactButtonText}>Abrir WhatsApp</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.contactCard}>
              <Text style={styles.contactTitle}>🕒 Horário de Atendimento</Text>
              <Text style={styles.contactDetails}>
                Segunda a Sexta: 08h00 - 18h00{'\n'}
                Sábado: 08h00 - 12h00{'\n'}
                Domingo: Fechado
              </Text>
            </View>
          </View>
        )}

        {activeSection === 'tutorials' && (
          <View style={styles.sectionContent}>
            <Text style={styles.sectionTitle}>Tutoriais em Vídeo</Text>
            
            <View style={styles.tutorialCard}>
              <Text style={styles.tutorialTitle}>🎥 Primeiros Passos</Text>
              <Text style={styles.tutorialDescription}>
                Aprenda a criar sua primeira turma e inserir notas
              </Text>
              <View style={styles.comingSoon}>
                <Text style={styles.comingSoonText}>Em Breve</Text>
              </View>
            </View>

            <View style={styles.tutorialCard}>
              <Text style={styles.tutorialTitle}>🎥 Modo Voz</Text>
              <Text style={styles.tutorialDescription}>
                Domine a inserção de notas por comando de voz
              </Text>
              <View style={styles.comingSoon}>
                <Text style={styles.comingSoonText}>Em Breve</Text>
              </View>
            </View>

            <View style={styles.tutorialCard}>
              <Text style={styles.tutorialTitle}>🎥 Estatísticas Avançadas</Text>
              <Text style={styles.tutorialDescription}>
                Como interpretar e usar as estatísticas da turma
              </Text>
              <View style={styles.comingSoon}>
                <Text style={styles.comingSoonText}>Em Breve</Text>
              </View>
            </View>

            <Text style={styles.tutorialNote}>
              Os tutoriais em vídeo estarão disponíveis em breve no nosso canal do YouTube.
            </Text>
          </View>
        )}

        {/* Informações da Versão */}
        <View style={styles.versionInfo}>
          <Text style={styles.versionText}>FimTrimestre v1.0.0</Text>
          <Text style={styles.versionDetail}>Desenvolvido para professores de Moçambique</Text>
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
  },
  sectionNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  sectionButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  sectionButtonActive: {
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primary,
  },
  sectionText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  sectionTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionContent: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 20,
  },
  faqItem: {
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  faqQuestion: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f8fafc',
  },
  faqQuestionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginRight: 12,
  },
  faqIcon: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  faqAnswer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  faqAnswerText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  contactCard: {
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
  contactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  contactDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  contactDetails: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  contactButton: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  whatsappButton: {
    backgroundColor: '#25D366',
  },
  contactButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  tutorialCard: {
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
  tutorialTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  tutorialDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
    lineHeight: 20,
  },
  comingSoon: {
    backgroundColor: COLORS.primary + '20',
    padding: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  comingSoonText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  tutorialNote: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 20,
  },
  versionInfo: {
    alignItems: 'center',
    padding: 20,
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  versionText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  versionDetail: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});