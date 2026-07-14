export interface Athlete {
  nome: string;
  cpf: string;
}

export interface Guest {
  nome: string;
  cpf: string;
}

export interface TeamRegistration {
  id: string;
  redeSupermercado: string;
  responsavel: string;
  cpfResponsavel: string;
  celular: string;
  atletas: Athlete[]; // Exactly 12 athletes
  convidados: Guest[]; // Up to 6 guests
  protocolo: string; // Unique formatted code, e.g. NET-26-XXXX
  createdAt: string; // ISO date-time string
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
}
