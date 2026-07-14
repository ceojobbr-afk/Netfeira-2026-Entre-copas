import { TeamRegistration, AuditLog, Athlete, Guest } from "../types";

// Helper to generate unique protocol codes
export function generateProtocol(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let randomPart = "";
  for (let i = 0; i < 5; i++) {
    randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `NET-2026-${randomPart}`;
}

// CPF formatting helper: 000.000.000-00
export function formatCPF(value: string): string {
  const numeric = value.replace(/\D/g, "").slice(0, 11);
  if (numeric.length <= 3) return numeric;
  if (numeric.length <= 6) return `${numeric.slice(0, 3)}.${numeric.slice(3)}`;
  if (numeric.length <= 9) return `${numeric.slice(0, 3)}.${numeric.slice(3, 6)}.${numeric.slice(6)}`;
  return `${numeric.slice(0, 3)}.${numeric.slice(3, 6)}.${numeric.slice(6, 9)}-${numeric.slice(9)}`;
}

// Phone formatting helper: (XX) 9XXXX-XXXX
export function formatPhone(value: string): string {
  const numeric = value.replace(/\D/g, "").slice(0, 11);
  if (numeric.length <= 2) return numeric.length > 0 ? `(${numeric}` : "";
  if (numeric.length <= 7) return `(${numeric.slice(0, 2)}) ${numeric.slice(2)}`;
  return `(${numeric.slice(0, 2)}) ${numeric.slice(2, 7)}-${numeric.slice(7)}`;
}

// Basic validation helpers
export function validateCPF(cpf: string): boolean {
  const clean = cpf.replace(/\D/g, "");
  if (clean.length !== 11) return false;
  // Reject identical digits (e.g. 111.111.111-11)
  if (/^(\d)\1{10}$/.test(clean)) return false;
  
  // Basic digit validation
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(clean[i]) * (10 - i);
  let rest = sum % 11;
  let digit1 = rest < 2 ? 0 : 11 - rest;
  
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(clean[i]) * (11 - i);
  rest = sum % 11;
  let digit2 = rest < 2 ? 0 : 11 - rest;
  
  return digit1 === parseInt(clean[9]) && digit2 === parseInt(clean[10]);
}

export function validatePhone(phone: string): boolean {
  const clean = phone.replace(/\D/g, "");
  return clean.length === 11 && clean[2] === "9"; // standard 11-digit cell phone in Brazil (DDD + 9XXXXXXXX)
}

const STORAGE_KEY = "copa_demarchi_netfeira_registrations";
const LOGS_KEY = "copa_demarchi_netfeira_logs";

// Pre-generated high-fidelity athletes for mock teams
const getMockAthletes = (teamPrefix: string): Athlete[] => {
  const firstNames = [
    "Thiago", "Rodrigo", "Lucas", "Gabriel", "Matheus", "Felipe", "Gustavo", "Bruno", 
    "Guilherme", "Rafael", "Daniel", "André", "Leonardo", "Marcelo", "Arthur", "Vinícius"
  ];
  const lastNames = [
    "Silva", "Santos", "Oliveira", "Souza", "Rodrigues", "Ferreira", "Alves", "Pereira",
    "Gomes", "Ribeiro", "Martins", "Carvalho", "Almeida", "Lopes", "Costa", "Barbosa"
  ];
  
  const athletes: Athlete[] = [];
  for (let i = 1; i <= 12; i++) {
    const fName = firstNames[(i * 3 + teamPrefix.charCodeAt(0)) % firstNames.length];
    const lName = lastNames[(i * 2 + teamPrefix.charCodeAt(1)) % lastNames.length];
    // Generate valid-looking fake CPF
    const baseNum = Math.floor(100000000 + Math.random() * 900000000).toString();
    // Simplified checksum for mock CPF
    let s1 = 0, s2 = 0;
    for (let j = 0; j < 9; j++) {
      s1 += parseInt(baseNum[j]) * (10 - j);
      s2 += parseInt(baseNum[j]) * (11 - j);
    }
    const d1 = (s1 * 10) % 11 % 10;
    s2 += d1 * 2;
    const d2 = (s2 * 10) % 11 % 10;
    const cleanCPF = `${baseNum}${d1}${d2}`;
    
    athletes.push({
      nome: `${fName} ${lName}`,
      cpf: formatCPF(cleanCPF)
    });
  }
  return athletes;
};

// Initial realistic data
const initialRegistrations: TeamRegistration[] = [
  {
    id: "reg-1",
    redeSupermercado: "Supermercados D'Avó",
    responsavel: "Marcos Aurélio de Souza",
    cpfResponsavel: "318.492.108-45",
    celular: "(11) 98745-1210",
    atletas: getMockAthletes("DAV"),
    convidados: [
      { nome: "Carlos Henrique Ramos", cpf: "128.481.932-11" },
      { nome: "Patricia Gualberto", cpf: "392.110.485-92" }
    ],
    protocolo: "NET-2026-X8B9R",
    createdAt: "2026-07-12T14:32:00.000Z"
  },
  {
    id: "reg-2",
    redeSupermercado: "Lopes Supermercados",
    responsavel: "Fernando de Alencar",
    cpfResponsavel: "412.003.582-99",
    celular: "(11) 97412-8854",
    atletas: getMockAthletes("LOP"),
    convidados: [
      { nome: "Reginaldo de Assis", cpf: "294.015.334-08" }
    ],
    protocolo: "NET-2026-T7N2P",
    createdAt: "2026-07-13T09:15:00.000Z"
  }
];

const initialLogs: AuditLog[] = [
  {
    id: "log-1",
    action: "Sistema Inicializado",
    details: "Aplicação inicializada com dados padrão da Etapa NETFEIRA.",
    timestamp: "2026-07-12T12:00:00.000Z"
  },
  {
    id: "log-2",
    action: "Inscrição Realizada",
    details: "Equipe 'Supermercados D'Avó' cadastrada com protocolo NET-2026-X8B9R.",
    timestamp: "2026-07-12T14:32:00.000Z"
  },
  {
    id: "log-3",
    action: "Inscrição Realizada",
    details: "Equipe 'Lopes Supermercados' cadastrada com protocolo NET-2026-T7N2P.",
    timestamp: "2026-07-13T09:15:00.000Z"
  }
];

export function getRegistrations(): TeamRegistration[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialRegistrations));
    return initialRegistrations;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return initialRegistrations;
  }
}

export function saveRegistration(reg: Omit<TeamRegistration, "id" | "protocolo" | "createdAt">): TeamRegistration {
  const list = getRegistrations();
  const protocol = generateProtocol();
  const newReg: TeamRegistration = {
    ...reg,
    id: `reg-${Date.now()}`,
    protocolo: protocol,
    createdAt: new Date().toISOString()
  };
  
  list.unshift(newReg); // add to top
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  
  // Log this event
  addAuditLog("Inscrição Realizada", `Equipe '${reg.redeSupermercado}' inscrita com sucesso sob o protocolo ${protocol}.`);
  
  return newReg;
}

export function updateRegistration(id: string, reg: Omit<TeamRegistration, "id" | "protocolo" | "createdAt">): TeamRegistration {
  const list = getRegistrations();
  const index = list.findIndex(r => r.id === id);
  if (index === -1) {
    return saveRegistration(reg);
  }
  
  const existing = list[index];
  const updatedReg: TeamRegistration = {
    ...existing,
    ...reg,
  };
  
  list[index] = updatedReg;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  
  addAuditLog("Inscrição Atualizada", `Equipe '${reg.redeSupermercado}' atualizou dados de inscrição (Protocolo ${existing.protocolo}).`);
  
  return updatedReg;
}

export function findRegistration(searchQuery: string): TeamRegistration | null {
  const list = getRegistrations();
  const query = searchQuery.trim().toUpperCase().replace(/[\s.-]/g, ""); // strip spacing, dots, dashes
  if (!query) return null;
  
  return list.find(r => {
    const pClean = r.protocolo.toUpperCase().replace(/[\s.-]/g, "");
    const cpfClean = r.cpfResponsavel.replace(/\D/g, "");
    return pClean === query || cpfClean === query;
  }) || null;
}

export function deleteRegistration(id: string): void {
  const list = getRegistrations();
  const target = list.find(r => r.id === id);
  const updated = list.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  if (target) {
    addAuditLog("Exclusão de Inscrição", `Equipe '${target.redeSupermercado}' (Protocolo ${target.protocolo}) foi excluída.`);
  }
}

export function getAuditLogs(): AuditLog[] {
  const data = localStorage.getItem(LOGS_KEY);
  if (!data) {
    localStorage.setItem(LOGS_KEY, JSON.stringify(initialLogs));
    return initialLogs;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return initialLogs;
  }
}

export function addAuditLog(action: string, details: string): void {
  const logs = getAuditLogs();
  const newLog: AuditLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    action,
    details,
    timestamp: new Date().toISOString()
  };
  logs.unshift(newLog); // latest first
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}
