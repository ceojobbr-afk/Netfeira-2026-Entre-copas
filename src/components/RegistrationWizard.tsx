import React, { useState } from "react";
import { Athlete, Guest, TeamRegistration } from "../types";
import { 
  formatCPF, 
  formatPhone, 
  validateCPF, 
  validatePhone, 
  saveRegistration,
  updateRegistration,
  findRegistration,
  addAuditLog
} from "../lib/storage";
import { 
  User, 
  Users, 
  UserPlus, 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  Trash2, 
  Plus, 
  AlertCircle, 
  Sparkles, 
  Ticket,
  Lock,
  FolderOpen,
  Save,
  Search
} from "lucide-react";

interface RegistrationWizardProps {
  step: number;
  setStep: (step: number) => void;
  redeSupermercado: string;
  setRedeSupermercado: (val: string) => void;
  responsavel: string;
  setResponsavel: (val: string) => void;
  cpfResponsavel: string;
  setCpfResponsavel: (val: string) => void;
  celular: string;
  setCelular: (val: string) => void;
  atletas: Athlete[];
  setAtletas: (atletas: Athlete[]) => void;
  convidados: Guest[];
  setConvidados: (convidados: Guest[]) => void;
  completedRegistration: TeamRegistration | null;
  setCompletedRegistration: (reg: TeamRegistration | null) => void;
  editingRegistrationId: string | null;
  setEditingRegistrationId: (id: string | null) => void;
  onSuccess: (reg: TeamRegistration) => void;
  onOpenAdmin: () => void;
}

export default function RegistrationWizard({
  step,
  setStep,
  redeSupermercado,
  setRedeSupermercado,
  responsavel,
  setResponsavel,
  cpfResponsavel,
  setCpfResponsavel,
  celular,
  setCelular,
  atletas,
  setAtletas,
  convidados,
  setConvidados,
  completedRegistration,
  setCompletedRegistration,
  editingRegistrationId,
  setEditingRegistrationId,
  onSuccess,
  onOpenAdmin
}: RegistrationWizardProps) {
  // Step errors remain local to wizard
  const [step1Errors, setStep1Errors] = useState<Record<string, string>>({});
  const [step2Errors, setStep2Errors] = useState<Record<number, { nome?: string; cpf?: string }>>({});
  const [step3Errors, setStep3Errors] = useState<Record<number, { nome?: string }>>({});

  // Formatters
  const handleCPFChange = (value: string, setter: (val: string) => void) => {
    setter(formatCPF(value));
  };

  const handlePhoneChange = (value: string) => {
    setCelular(formatPhone(value));
  };

  // Autocomplete 12 Athletes with high-fidelity realistic names and valid CPFs for rapid testing
  const handleAutofillMockAthletes = () => {
    const mockNames = [
      "Alessandro Silva Ramos", "Carlos Eduardo Guedes", "Matheus Pinheiro", 
      "Felipe Martins Oliveira", "Daniel de Souza Araujo", "Lucas Rodrigues Barbosa", 
      "Guilherme de Almeida", "Rodrigo Costa Ferreira", "Bruno Nogueira Santos", 
      "Thiago Lopes de Carvalho", "Rafael Marques Lima", "Gabriel de Oliveira Martins"
    ];

    const filled = mockNames.map((name) => {
      // Generate a valid CPF format sequence
      const baseNum = Math.floor(100000000 + Math.random() * 900000000).toString();
      let s1 = 0, s2 = 0;
      for (let j = 0; j < 9; j++) {
        s1 += parseInt(baseNum[j]) * (10 - j);
        s2 += parseInt(baseNum[j]) * (11 - j);
      }
      const d1 = (s1 * 10) % 11 % 10;
      s2 += d1 * 2;
      const d2 = (s2 * 10) % 11 % 10;
      const cleanCPF = `${baseNum}${d1}${d2}`;
      
      return {
        nome: name,
        cpf: formatCPF(cleanCPF)
      };
    });

    setAtletas(filled);
    setStep2Errors({});
  };

  // Autofill representative for development convenience
  const handleAutofillStep1 = () => {
    setRedeSupermercado("Supermercados Pão de Mel");
    setResponsavel("Claudio Bernal Neto");
    
    const baseNum = "429112838";
    let s1 = 0, s2 = 0;
    for (let j = 0; j < 9; j++) {
      s1 += parseInt(baseNum[j]) * (10 - j);
      s2 += parseInt(baseNum[j]) * (11 - j);
    }
    const d1 = (s1 * 10) % 11 % 10;
    s2 += d1 * 2;
    const d2 = (s2 * 10) % 11 % 10;
    
    setCpfResponsavel(formatCPF(`${baseNum}${d1}${d2}`));
    setCelular(formatPhone("11993411094"));
    setStep1Errors({});
  };

  // Step Validation logic
  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    if (!redeSupermercado.trim()) errors.redeSupermercado = "Rede de supermercado é obrigatória.";
    if (!responsavel.trim()) errors.responsavel = "Nome do responsável é obrigatório.";
    
    if (!cpfResponsavel.trim()) {
      errors.cpfResponsavel = "CPF é obrigatório.";
    } else if (!validateCPF(cpfResponsavel)) {
      errors.cpfResponsavel = "CPF inválido. Forneça um CPF real.";
    }

    if (!celular.trim()) {
      errors.celular = "Celular é obrigatório.";
    } else if (!validatePhone(celular)) {
      errors.celular = "Celular inválido. Use formato DDD + 9 dígitos.";
    }

    setStep1Errors(errors);
    return Object.keys(errors).length === 0;
  };

  const [searchQuery, setSearchQuery] = useState("");
  const [searchError, setSearchError] = useState("");

  const handleLoadRegistration = () => {
    if (!searchQuery.trim()) {
      setSearchError("Por favor, digite um protocolo ou CPF.");
      return;
    }
    const found = findRegistration(searchQuery);
    if (!found) {
      setSearchError("Inscrição ou rascunho não localizado. Verifique os dados digitados.");
      return;
    }

    // Populate registration state
    setRedeSupermercado(found.redeSupermercado);
    setResponsavel(found.responsavel);
    setCpfResponsavel(found.cpfResponsavel);
    setCelular(found.celular);
    
    // Fill the 12 athlete slots with existing ones, padding with blank ones
    const loadedAthletes = Array.from({ length: 12 }, (_, i) => {
      return found.atletas[i] || { nome: "", cpf: "" };
    });
    setAtletas(loadedAthletes);
    setConvidados(found.convidados);
    
    setEditingRegistrationId(found.id);
    setCompletedRegistration(null);
    setSearchQuery("");
    setSearchError("");
    
    // Go directly to Step 2 so they can continue filling the athletes
    setStep(2);
  };

  const handleSaveDraft = () => {
    if (!validateStep1()) {
      setStep(1); // take back to step 1 to fix errors
      return;
    }

    const registrationData = {
      redeSupermercado: redeSupermercado.trim(),
      responsavel: responsavel.trim(),
      cpfResponsavel: cpfResponsavel,
      celular: celular,
      // Filter out completely blank athletes to keep list clean of fully empty entries
      atletas: atletas.filter(at => at.nome.trim() !== "").map(at => ({ nome: at.nome.trim(), cpf: at.cpf })),
      convidados: convidados.filter(g => g.nome.trim() !== "").map(g => ({ nome: g.nome.trim(), cpf: g.cpf }))
    };

    let savedReg: TeamRegistration;
    if (editingRegistrationId) {
      savedReg = updateRegistration(editingRegistrationId, registrationData);
    } else {
      savedReg = saveRegistration(registrationData);
    }

    setCompletedRegistration(savedReg);
    setStep(4);
    
    addAuditLog("Rascunho Salvo", `Inscrição parcial para '${redeSupermercado.trim()}' salva sob protocolo ${savedReg.protocolo}.`);
  };

  const validateStep2 = (): boolean => {
    const errors: Record<number, { nome?: string; cpf?: string }> = {};
    let isValid = true;

    atletas.forEach((at, index) => {
      const nameTrim = at.nome.trim();
      const cpfTrim = at.cpf.trim();
      
      // Validate only if at least one of the fields is filled
      if (nameTrim || cpfTrim) {
        const atErrors: { nome?: string; cpf?: string } = {};
        if (!nameTrim) {
          atErrors.nome = "Nome é obrigatório.";
          isValid = false;
        }
        if (!cpfTrim) {
          atErrors.cpf = "CPF é obrigatório.";
          isValid = false;
        } else if (!validateCPF(at.cpf)) {
          atErrors.cpf = "CPF inválido.";
          isValid = false;
        }

        if (Object.keys(atErrors).length > 0) {
          errors[index] = atErrors;
        }
      }
    });

    setStep2Errors(errors);
    return isValid;
  };

  const validateStep3 = (): boolean => {
    const errors: Record<number, { nome?: string }> = {};
    let isValid = true;

    convidados.forEach((g, index) => {
      if (!g.nome.trim()) {
        errors[index] = { nome: "Nome é obrigatório." };
        isValid = false;
      }
    });

    setStep3Errors(errors);
    return isValid;
  };

  // Navigators
  const handleNext = () => {
    if (step === 1) {
      if (validateStep1()) setStep(2);
    } else if (step === 2) {
      if (validateStep2()) setStep(3);
    } else if (step === 3) {
      if (validateStep3()) {
        handleSubmit();
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  // Guest actions
  const addGuest = () => {
    if (convidados.length >= 6) return;
    setConvidados([...convidados, { nome: "", cpf: "" }]);
  };

  const removeGuest = (index: number) => {
    const updated = convidados.filter((_, i) => i !== index);
    setConvidados(updated);
  };

  const handleGuestChange = (index: number, field: keyof Guest, value: string) => {
    const updated = [...convidados];
    if (field === "cpf") {
      updated[index][field] = formatCPF(value);
    } else {
      updated[index][field] = value;
    }
    setConvidados(updated);
  };

  // Athlete rows updates
  const handleAthleteChange = (index: number, field: keyof Athlete, value: string) => {
    const updated = [...atletas];
    if (field === "cpf") {
      updated[index][field] = formatCPF(value);
    } else {
      updated[index][field] = value;
    }
    setAtletas(updated);
  };

  // Final registration submission
  const handleSubmit = () => {
    const registrationData = {
      redeSupermercado: redeSupermercado.trim(),
      responsavel: responsavel.trim(),
      cpfResponsavel: cpfResponsavel,
      celular: celular,
      atletas: atletas.filter(at => at.nome.trim() !== "").map(at => ({ nome: at.nome.trim(), cpf: at.cpf })),
      convidados: convidados.filter(g => g.nome.trim() !== "").map(g => ({ nome: g.nome.trim(), cpf: g.cpf }))
    };

    let savedReg: TeamRegistration;
    if (editingRegistrationId) {
      savedReg = updateRegistration(editingRegistrationId, registrationData);
    } else {
      savedReg = saveRegistration(registrationData);
    }

    setCompletedRegistration(savedReg);
    setStep(4);
  };

  // Reset registration
  const handleReset = () => {
    setStep(1);
    setRedeSupermercado("");
    setResponsavel("");
    setCpfResponsavel("");
    setCelular("");
    setAtletas(Array.from({ length: 12 }, () => ({ nome: "", cpf: "" })));
    setConvidados([]);
    setCompletedRegistration(null);
    setEditingRegistrationId(null);
    setStep1Errors({});
    setStep2Errors({});
    setStep3Errors({});
    setSearchQuery("");
    setSearchError("");
  };

  // Progress Bar Steps Rendering
  const stepsData = [
    { num: 1, label: "Responsável", icon: User },
    { num: 2, label: "Atletas (12)", icon: Users },
    { num: 3, label: "Convidados", icon: UserPlus },
    { num: 4, label: "Concluído", icon: CheckCircle2 }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden max-w-4xl mx-auto">
      {/* Decorative emerald line on top */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>

      {/* Admin Quick Entry Key */}
      {step !== 4 && (
        <div className="flex justify-end mb-4">
          <button 
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/20 text-slate-400 hover:text-emerald-400 text-xs rounded-xl font-medium transition-all cursor-pointer"
            id="btn-admin-gate"
          >
            <Lock className="w-3.5 h-3.5" />
            Painel da Coordenação
          </button>
        </div>
      )}

      {/* Progress Indicators Header */}
      <div className="mb-8 select-none">
        <div className="flex items-center justify-between">
          {stepsData.map((s, idx) => {
            const Icon = s.icon;
            const isActive = step === s.num;
            const isCompleted = step > s.num;
            
            return (
              <React.Fragment key={s.num}>
                <div className="flex flex-col items-center flex-1 relative">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${
                    isActive 
                      ? "bg-emerald-500/10 border-emerald-500 text-emerald-400 ring-2 ring-emerald-500/20" 
                      : isCompleted 
                      ? "bg-emerald-500 border-emerald-500 text-slate-950" 
                      : "bg-slate-950 border-slate-800 text-slate-500"
                  }`}>
                    {isCompleted ? <CheckCircle2 className="w-5 h-5 font-bold" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span className={`text-[10px] font-mono font-bold uppercase tracking-wider mt-2 hidden sm:inline ${
                    isActive ? "text-emerald-400" : isCompleted ? "text-slate-300" : "text-slate-600"
                  }`}>
                    {s.label}
                  </span>
                </div>
                {idx < stepsData.length - 1 && (
                  <div className={`h-0.5 flex-1 mx-2 transition-all duration-300 ${
                    step > s.num ? "bg-emerald-500" : "bg-slate-800"
                  }`}></div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Form Content Steps */}
      <div className="space-y-6">
        
        {/* STEP 1: GENERAL REPRESENTATIVE DETAILS */}
        {step === 1 && (
          <div className="space-y-5">
            {/* SEARCH / RESUME REGISTRATION WIDGET */}
            <div className="bg-slate-950/40 p-4 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row gap-4 items-center justify-between shadow-lg">
              <div className="space-y-1 text-left">
                <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                  <Search className="w-4 h-4 text-emerald-400" />
                  Já iniciou uma inscrição ou salvou rascunho?
                </h4>
                <p className="text-xs text-slate-400">
                  Insira o número de Protocolo ou CPF do Responsável para carregar e continuar preenchendo os atletas.
                </p>
              </div>
              
              <div className="flex w-full md:w-auto items-stretch gap-2 shrink-0">
                <div className="relative flex-1 md:w-64">
                  <input
                    type="text"
                    placeholder="Protocolo ou CPF"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setSearchError("");
                    }}
                    className="w-full h-10 bg-slate-950 border border-slate-850 focus:border-emerald-500 rounded-xl px-3 text-xs font-mono text-slate-100 placeholder-slate-700 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleLoadRegistration}
                  className="bg-emerald-600 hover:bg-emerald-500 text-slate-950 hover:text-white font-bold px-4 rounded-xl text-xs flex items-center gap-1.5 transition-all h-10 cursor-pointer"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Carregar
                </button>
              </div>
            </div>
            {searchError && (
              <p className="text-xs text-rose-400 flex items-center gap-1.5 -mt-3 pl-1 bg-rose-950/20 border border-rose-900/30 rounded-xl px-3 py-2"><AlertCircle className="w-3.5 h-3.5" /> {searchError}</p>
            )}

            <div className="border-b border-slate-800/80 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h3 className="text-lg font-display font-semibold text-slate-100 flex items-center gap-2">
                  <span className="text-emerald-400">01.</span> Dados Gerais do Responsável
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Preencha as informações básicas do coordenador técnico da rede de supermercado.
                </p>
              </div>

              {/* Developer autocomplete bypass for rapid inspection */}
              <button
                type="button"
                onClick={handleAutofillStep1}
                className="text-[10px] font-mono text-emerald-500 hover:text-emerald-400 hover:underline bg-emerald-950/20 px-2 py-1 rounded border border-emerald-900/30 font-bold"
              >
                ⚡ Preenchimento Rápido (Teste)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Supermarket input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold" htmlFor="redeSupermercado">
                  Rede de Supermercado <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  id="redeSupermercado"
                  value={redeSupermercado}
                  onChange={(e) => {
                    setRedeSupermercado(e.target.value);
                    if (step1Errors.redeSupermercado) delete step1Errors.redeSupermercado;
                  }}
                  placeholder="Ex: Supermercados Lopes"
                  className={`w-full bg-slate-950 border focus:border-emerald-500 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm ${
                    step1Errors.redeSupermercado ? "border-rose-500/40 focus:border-rose-500" : "border-slate-800"
                  }`}
                />
                {step1Errors.redeSupermercado && (
                  <p className="text-xs text-rose-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {step1Errors.redeSupermercado}</p>
                )}
              </div>

              {/* Technical Representative Name input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold" htmlFor="responsavel">
                  Responsável Técnico da Equipe <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  id="responsavel"
                  value={responsavel}
                  onChange={(e) => {
                    setResponsavel(e.target.value);
                    if (step1Errors.responsavel) delete step1Errors.responsavel;
                  }}
                  placeholder="Nome completo do coordenador"
                  className={`w-full bg-slate-950 border focus:border-emerald-500 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm ${
                    step1Errors.responsavel ? "border-rose-500/40 focus:border-rose-500" : "border-slate-800"
                  }`}
                />
                {step1Errors.responsavel && (
                  <p className="text-xs text-rose-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {step1Errors.responsavel}</p>
                )}
              </div>

              {/* Representative CPF input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold" htmlFor="cpfResponsavel">
                  CPF <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  id="cpfResponsavel"
                  value={cpfResponsavel}
                  onChange={(e) => {
                    handleCPFChange(e.target.value, setCpfResponsavel);
                    if (step1Errors.cpfResponsavel) delete step1Errors.cpfResponsavel;
                  }}
                  placeholder="000.000.000-00"
                  className={`w-full bg-slate-950 border focus:border-emerald-500 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm font-mono ${
                    step1Errors.cpfResponsavel ? "border-rose-500/40 focus:border-rose-500" : "border-slate-800"
                  }`}
                />
                {step1Errors.cpfResponsavel && (
                  <p className="text-xs text-rose-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {step1Errors.cpfResponsavel}</p>
                )}
              </div>

              {/* Representative Phone input */}
              <div className="space-y-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold" htmlFor="celular">
                  Celular (WhatsApp) <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  id="celular"
                  value={celular}
                  onChange={(e) => {
                    handlePhoneChange(e.target.value);
                    if (step1Errors.celular) delete step1Errors.celular;
                  }}
                  placeholder="(11) 99999-9999"
                  className={`w-full bg-slate-950 border focus:border-emerald-500 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm font-mono ${
                    step1Errors.celular ? "border-rose-500/40 focus:border-rose-500" : "border-slate-800"
                  }`}
                />
                {step1Errors.celular && (
                  <p className="text-xs text-rose-400 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> {step1Errors.celular}</p>
                )}
              </div>

            </div>

            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 text-[11px] text-slate-400 leading-relaxed">
              💡 <span className="text-emerald-400 font-bold">Consinto Automático:</span> Ao prosseguir com a inscrição, o responsável declara autorização prévia e responsabilidade pela veracidade técnica dos dados dos atletas cadastrados de acordo com a LGPD.
            </div>
          </div>
        )}

        {/* STEP 2: ATHLETES REGISTRATION (EXACTLY 12 MANDATORY) */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="border-b border-slate-800/80 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-lg font-display font-semibold text-slate-100 flex items-center gap-2">
                  <span className="text-emerald-400">02.</span> Cadastro de Atletas (12 Obrigatórios)
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Insira o nome completo e o CPF individual de cada um dos <span className="font-semibold text-emerald-400">12 atletas exigidos</span> pelo regulamento da Copa.
                </p>
              </div>

              {/* Developer autocomplete bypass for rapid inspection of exactly 12 fields */}
              <button
                type="button"
                onClick={handleAutofillMockAthletes}
                className="text-xs font-bold text-emerald-400 hover:text-emerald-300 bg-emerald-950/40 border border-emerald-500/20 hover:border-emerald-500/40 px-3.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Autopreencher 12 Atletas (Teste)
              </button>
            </div>

            {/* INCOMPLETE WARNING BANNER */}
            {(() => {
              const filledCount = atletas.filter(at => at.nome.trim() !== "").length;
              return filledCount < 12 ? (
                <div className="bg-amber-950/20 border border-amber-900/40 rounded-2xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-amber-400">Inscrição em Andamento (Rascunho)</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Você preencheu <span className="font-bold text-amber-300">{filledCount} de 12 atletas</span> até agora. São necessários exatamente 12 atletas cadastrados para concluir a inscrição oficial. Caso não tenha os dados completos de todos os jogadores neste momento, clique em <span className="font-bold text-amber-300">"Salvar Rascunho"</span> no rodapé para guardar as informações e preencher o restante depois!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-emerald-950/20 border border-emerald-900/40 rounded-2xl p-4 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-emerald-400">Equipe Completa!</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Excelente! Você preencheu todos os <span className="font-bold text-emerald-400">12 atletas</span> exigidos. Prossiga para o próximo passo para adicionar convidados extras (opcional) ou salvar.
                    </p>
                  </div>
                </div>
              );
            })()}

            {/* Grid for the 12 Athlete Forms */}
            <div className="max-h-[450px] overflow-y-auto pr-1 space-y-3 p-1">
              {atletas.map((at, index) => {
                const hasRowErrors = step2Errors[index];
                
                return (
                  <div 
                    key={index} 
                    className={`p-4 bg-slate-950/50 rounded-2xl border transition-all ${
                      hasRowErrors ? "border-rose-500/20 bg-rose-950/5" : "border-slate-800/80 hover:border-slate-800"
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      {/* Number Indicator */}
                      <div className="flex items-center gap-2 md:w-20 shrink-0">
                        <span className="w-6 h-6 rounded bg-slate-800 text-[10px] font-mono font-bold text-slate-400 flex items-center justify-center">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold md:hidden">
                          Atleta
                        </span>
                      </div>

                      {/* Name input */}
                      <div className="flex-1 space-y-1">
                        <input
                          type="text"
                          value={at.nome}
                          onChange={(e) => {
                            handleAthleteChange(index, "nome", e.target.value);
                            if (step2Errors[index]?.nome) {
                              const updatedErrors = { ...step2Errors };
                              delete updatedErrors[index].nome;
                              setStep2Errors(updatedErrors);
                            }
                          }}
                          placeholder="Nome Completo do Atleta"
                          className={`w-full bg-slate-950 border focus:border-emerald-500 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-700 focus:outline-none transition-all ${
                            step2Errors[index]?.nome ? "border-rose-500/30" : "border-slate-900"
                          }`}
                        />
                        {step2Errors[index]?.nome && (
                          <span className="text-[10px] text-rose-400 block pl-1 font-sans">{step2Errors[index].nome}</span>
                        )}
                      </div>

                      {/* CPF input */}
                      <div className="md:w-56 space-y-1">
                        <input
                          type="text"
                          value={at.cpf}
                          onChange={(e) => {
                            handleAthleteChange(index, "cpf", e.target.value);
                            if (step2Errors[index]?.cpf) {
                              const updatedErrors = { ...step2Errors };
                              delete updatedErrors[index].cpf;
                              setStep2Errors(updatedErrors);
                            }
                          }}
                          placeholder="CPF do Atleta"
                          className={`w-full bg-slate-950 border focus:border-emerald-500 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-700 focus:outline-none transition-all font-mono ${
                            step2Errors[index]?.cpf ? "border-rose-500/30" : "border-slate-900"
                          }`}
                        />
                        {step2Errors[index]?.cpf && (
                          <span className="text-[10px] text-rose-400 block pl-1 font-sans">{step2Errors[index].cpf}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: CONVIDADOS EXTRAS (OPTIONAL, UP TO 6) */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="border-b border-slate-800/80 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h3 className="text-lg font-display font-semibold text-slate-100 flex items-center gap-2">
                  <span className="text-emerald-400">03.</span> Convidados Extras Homologados
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Adicione até <span className="font-semibold text-emerald-400">6 convidados extras</span> homologados para acompanhar a equipe (opcional).
                </p>
              </div>

              {convidados.length < 6 && (
                <button
                  type="button"
                  onClick={addGuest}
                  className="bg-slate-950 hover:bg-slate-800 text-emerald-400 font-semibold border border-slate-850 hover:border-emerald-500/20 py-2 px-4 rounded-xl flex items-center gap-2 transition-all text-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Adicionar Convidado ({convidados.length}/6)
                </button>
              )}
            </div>

            {convidados.length === 0 ? (
              <div className="p-8 text-center bg-slate-950/20 border border-slate-850 rounded-2xl space-y-3">
                <p className="text-sm text-slate-500">Nenhum convidado adicionado até o momento.</p>
                <button
                  type="button"
                  onClick={addGuest}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl font-semibold transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Incluir Primeiro Convidado
                </button>
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 p-1">
                {convidados.map((g, index) => (
                  <div key={index} className="p-4 bg-slate-950/50 rounded-2xl border border-slate-850 flex items-center gap-4">
                    
                    {/* Number Indicator */}
                    <div className="w-8 shrink-0">
                      <span className="text-xs font-mono font-bold text-slate-500">
                        C{index + 1}
                      </span>
                    </div>

                    {/* Guest Name */}
                    <div className="flex-1">
                      <input
                        type="text"
                        value={g.nome}
                        onChange={(e) => {
                          handleGuestChange(index, "nome", e.target.value);
                          if (step3Errors[index]?.nome) {
                            const updatedErrors = { ...step3Errors };
                            delete updatedErrors[index];
                            setStep3Errors(updatedErrors);
                          }
                        }}
                        placeholder="Nome Completo do Convidado"
                        className={`w-full bg-slate-950 border focus:border-emerald-500 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-700 focus:outline-none transition-all ${
                          step3Errors[index]?.nome ? "border-rose-500/30" : "border-slate-900"
                        }`}
                      />
                      {step3Errors[index]?.nome && (
                        <span className="text-[10px] text-rose-400 block pl-1">{step3Errors[index].nome}</span>
                      )}
                    </div>

                    {/* Guest CPF (optional) */}
                    <div className="w-48">
                      <input
                        type="text"
                        value={g.cpf}
                        onChange={(e) => handleGuestChange(index, "cpf", e.target.value)}
                        placeholder="CPF (Opcional)"
                        className="w-full bg-slate-950 border border-slate-900 focus:border-emerald-500 rounded-xl px-4 py-2 text-xs text-slate-200 placeholder-slate-700 focus:outline-none transition-all font-mono"
                      />
                    </div>

                    {/* Delete button */}
                    <button
                      type="button"
                      onClick={() => removeGuest(index)}
                      className="text-slate-500 hover:text-rose-400 p-2 hover:bg-slate-900 rounded-xl transition-all cursor-pointer"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 4: CONCLUSION (SUCCESS SUMMARY WITH PROTOCOL) */}
        {step === 4 && completedRegistration && (
          <div className="text-center py-6 space-y-6 max-w-md mx-auto">
            {completedRegistration.atletas.length < 12 ? (
              <>
                <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-amber-500/5 animate-pulse">
                  <AlertCircle className="w-8 h-8 text-amber-400" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-display font-semibold text-slate-100">Rascunho Salvo!</h3>
                  <p className="text-xs text-slate-400 px-4">
                    Seus dados parciais da equipe <span className="text-slate-200 font-bold">{completedRegistration.redeSupermercado}</span> foram guardados com sucesso para a Etapa NETFEIRA.
                  </p>
                </div>

                <div className="bg-amber-950/20 border border-amber-900/30 rounded-xl p-3.5 text-xs text-amber-300 space-y-1 text-left">
                  <p className="font-semibold flex items-center gap-1.5">
                    ⚠️ Atenção para o regulamento:
                  </p>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Para homologar a equipe na 7ª Copa Entre Redes De Marchi 2026, é obrigatório preencher exatamente <span className="font-bold text-amber-300">12 atletas</span>. Até agora você cadastrou <span className="font-bold text-amber-300">{completedRegistration.atletas.length} de 12</span>. 
                  </p>
                  <p className="text-slate-400 leading-relaxed text-[11px] pt-1">
                    Guarde o protocolo oficial abaixo. Você poderá usá-lo na tela inicial a qualquer momento para completar o restante do cadastro.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/5">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-xl font-display font-semibold text-slate-100">Inscrição Confirmada!</h3>
                  <p className="text-xs text-slate-400 px-4">
                    A equipe <span className="text-slate-200 font-bold">{completedRegistration.redeSupermercado}</span> foi registrada com sucesso sob a coordenação de Sérgio Bernal para a Etapa NETFEIRA.
                  </p>
                </div>
              </>
            )}

            {/* Unique protocol code section */}
            <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 space-y-1 font-mono">
              <p className="text-[10px] uppercase text-slate-500 tracking-wider font-semibold">Código de Protocolo Oficial</p>
              <h4 className="text-xl font-extrabold tracking-widest text-emerald-400">
                {completedRegistration.protocolo}
              </h4>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onSuccess(completedRegistration)}
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-950/20 text-sm cursor-pointer"
                id="btn-open-voucher-finish"
              >
                <Ticket className="w-4 h-4" />
                {completedRegistration.atletas.length < 12 ? "Visualizar Comprovante" : "Visualizar Voucher Oficial"}
              </button>
              
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 bg-slate-950 hover:bg-slate-800 text-slate-300 font-semibold py-3 px-6 rounded-xl border border-slate-850 transition-all text-sm cursor-pointer"
                id="btn-reset-wizard"
              >
                Nova Inscrição
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Footer Navigation Buttons */}
      {step !== 4 && (
        <div className="flex justify-between items-center pt-8 border-t border-slate-800/80 mt-8 gap-3 flex-wrap">
          <button
            type="button"
            onClick={handleBack}
            className={`px-5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-1.5 cursor-pointer ${
              step === 1 
                ? "text-slate-600 border border-slate-950 pointer-events-none" 
                : "bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-850"
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </button>

          <div className="flex items-center gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={handleSaveDraft}
                className="bg-slate-950 hover:bg-slate-800 text-amber-400 border border-slate-850 hover:border-amber-500/20 py-2.5 px-5 rounded-xl flex items-center gap-1.5 transition-all text-xs font-semibold cursor-pointer"
                title="Salva os dados digitados até agora para continuar depois"
              >
                <Save className="w-4 h-4" />
                Salvar Rascunho
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-6 rounded-xl flex items-center gap-1.5 transition-all shadow-lg shadow-emerald-950/20 text-xs cursor-pointer"
            >
              {step === 3 ? "Concluir Inscrição" : "Próximo Passo"}
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
