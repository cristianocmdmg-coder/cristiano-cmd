
export enum DeviceOS {
  ANDROID = 'Android',
  IOS = 'iOS',
  UNKNOWN = 'Desconhecido'
}

export enum RepairStatus {
  QUOTE_REQUESTED = 'Orçamento Solicitado',
  NEW = 'Novo',
  DIAGNOSING = 'Em Diagnóstico',
  WAITING_PARTS = 'Aguardando Peças',
  IN_PROGRESS = 'Em Reparo',
  COMPLETED = 'Concluído',
  DELIVERED = 'Entregue'
}

export interface RepairTicket {
  id: string;
  customerName: string;
  deviceModel: string;
  os: DeviceOS;
  issueDescription: string;
  status: RepairStatus;
  createdAt: string;
  notes: string;
  aiDiagnosis?: string;
  chatHistory: ChatMessage[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface AnalysisResult {
  identifiedModel: string;
  visibleDamage: string;
  suggestedAction: string;
}
