export interface Student {
    id: string;
    name: string;
    number: number;
    notes: {
      acs: number[];
      apt: number[];
      mediaACS?: number;
      mediaAPT?: number;
      mediaTrimestral?: number;
      status?: 'aprovado' | 'reprovado' | 'transicao';
    };
  }
  
  export interface Class {
    id: string;
    name: string;
    subject: string;
    trimester: 1 | 2 | 3;
    year: number;
    weights: { acs: number; apt: number };
    students: Student[];
    createdAt: Date;
  }
  
  // Tipos específicos do Expo
  export interface VoiceResult {
    text: string;
    confidence?: number;
  }

  export interface VoiceCommand {
    type: 'number' | 'navigation' | 'action';
    value: string | number;
    confidence: number;
  }
  
  export interface VoiceSettings {
    enabled: boolean;
    language: string;
    timeout: number;
    feedback: boolean;
  }