import React, { useState } from "react";
import RegistrationWizard from "./components/RegistrationWizard";
import AdminPanel from "./components/AdminPanel";
import Voucher from "./components/Voucher";
import { TeamRegistration, Athlete, Guest } from "./types";
import { Trophy, Calendar, Users, Award, Lock, CheckCircle, User, UserPlus } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"register" | "admin">("register");
  const [selectedVoucherReg, setSelectedVoucherReg] = useState<TeamRegistration | null>(null);

  // Lifted registration states to support live visual feedback
  const [step, setStep] = useState<number>(1);
  const [redeSupermercado, setRedeSupermercado] = useState<string>("");
  const [responsavel, setResponsavel] = useState<string>("");
  const [cpfResponsavel, setCpfResponsavel] = useState<string>("");
  const [celular, setCelular] = useState<string>("");
  const [atletas, setAtletas] = useState<Athlete[]>(
    Array.from({ length: 12 }, () => ({ nome: "", cpf: "" }))
  );
  const [convidados, setConvidados] = useState<Guest[]>([]);
  const [completedRegistration, setCompletedRegistration] = useState<TeamRegistration | null>(null);
  const [editingRegistrationId, setEditingRegistrationId] = useState<string | null>(null);

  const handleRegistrationSuccess = (reg: TeamRegistration) => {
    // Automatically open voucher upon successful completion of the wizard
    setSelectedVoucherReg(reg);
  };

  const stepsList = [
    { num: 1, title: "Responsável", desc: "Dados Gerais", icon: User },
    { num: 2, title: "Atletas", desc: "12 Jogadores", icon: Users },
    { num: 3, title: "Convidados", desc: "Até 6 pessoas", icon: UserPlus },
    { num: 4, title: "Conclusão", desc: "Voucher Oficial", icon: CheckCircle },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200 lg:h-screen lg:overflow-hidden">
      
      {/* Top micro bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 no-print shrink-0"></div>

      {/* Main app container with sidebar layout */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 relative">
        
        {/* SIDEBAR (Desktop) */}
        <aside className="w-full lg:w-[280px] bg-slate-900 border-b lg:border-b-0 lg:border-r border-slate-800/60 p-6 flex flex-col shrink-0 no-print justify-between select-none">
          <div className="space-y-8">
            {/* Logo area */}
            <div>
              <div className="font-display font-black text-xl tracking-wider bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-400 bg-clip-text text-transparent uppercase">
                DE MARCHI
              </div>
              <div className="text-[10px] font-mono tracking-widest text-slate-500 font-bold uppercase mt-1">
                7ª COPA ENTRE REDES 2026
              </div>
            </div>

            {/* Navigation Steps Indicator (Only shown during registration tab) */}
            {activeTab === "register" ? (
              <div className="space-y-4">
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                  Progresso da Inscrição
                </p>
                <nav className="space-y-3">
                  {stepsList.map((item) => {
                    const isActive = step === item.num;
                    const isCompleted = step > item.num;
                    const StepIcon = item.icon;

                    return (
                      <div 
                        key={item.num} 
                        className={`flex items-center gap-3 p-2.5 rounded-xl transition-all border ${
                          isActive 
                            ? "text-emerald-400 bg-emerald-950/20 border-emerald-500/20 shadow-lg shadow-emerald-950/15" 
                            : isCompleted 
                            ? "text-slate-300 border-transparent" 
                            : "text-slate-500 border-transparent"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-all shrink-0 ${
                          isActive 
                            ? "bg-emerald-500 border-emerald-500 text-slate-950 font-bold scale-105" 
                            : isCompleted 
                            ? "bg-emerald-950/40 border-emerald-500/20 text-emerald-400" 
                            : "bg-slate-950 border-slate-800 text-slate-600"
                        }`}>
                          {isCompleted ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <span className="text-xs font-mono font-bold">
                              {String(item.num).padStart(2, "0")}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className={`text-xs font-semibold ${isActive ? "text-emerald-400" : isCompleted ? "text-slate-200" : "text-slate-500"}`}>
                            {item.title}
                          </p>
                          <p className="text-[10px] text-slate-500 mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </nav>
              </div>
            ) : (
              /* If we are on Admin panel tab */
              <div className="space-y-4">
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold">
                  Navegação do Painel
                </p>
                <div className="flex items-center gap-3.5 p-3 rounded-xl text-emerald-400 bg-emerald-950/20 border border-emerald-500/10 shadow-lg shadow-emerald-950/15">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500 border border-emerald-500 text-slate-950 flex items-center justify-center font-bold shrink-0">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-emerald-400">
                      Painel de Controle
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Filtros, Logs & Exportação
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Admin Gate / Back button footer */}
          <div className="pt-6 border-t border-slate-850 mt-6 space-y-4">
            <button
              onClick={() => {
                setActiveTab(activeTab === "register" ? "admin" : "register");
              }}
              className="group flex items-center gap-2.5 text-[11px] font-mono tracking-wider text-slate-400 hover:text-emerald-400 transition-all font-bold uppercase bg-slate-950/40 hover:bg-slate-950/80 p-3 rounded-xl border border-slate-850 hover:border-emerald-500/20 w-full justify-start cursor-pointer"
              id="btn-sidebar-admin-gate"
            >
              <Lock className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
              {activeTab === "admin" ? "Voltar p/ Inscrição" : "Painel da Coordenação"}
            </button>

            <div className="text-[10px] text-slate-600 font-mono text-center">
              Etapa NETFEIRA v7.2
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 flex flex-col bg-slate-950 bg-[radial-gradient(circle_at_top_right,rgba(17,34,64,0.35),transparent_70%)] min-h-0 overflow-y-auto lg:h-screen lg:overflow-y-auto">
          
          {/* Header section */}
          <header className="p-6 sm:p-8 border-b border-slate-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 no-print shrink-0">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-950/40 border border-emerald-500/20 rounded-full text-emerald-400 text-xs font-mono font-bold tracking-wide mb-2">
                <Trophy className="w-3 h-3" />
                Etapa Oficial NETFEIRA
              </div>
              <h1 className="text-xl sm:text-2xl font-display font-extrabold text-slate-100 uppercase tracking-tight">
                Etapa <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">NETFEIRA</span>
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                7ª Copa Entre Redes De Marchi 2026 • Coordenação Geral de <span className="text-slate-200 font-semibold">Sérgio Bernal</span>.
              </p>
            </div>

            <div className="text-left sm:text-right shrink-0">
              <span className="text-[10px] font-mono tracking-widest text-slate-500 font-bold uppercase block">
                COORDENAÇÃO TÉCNICA
              </span>
              <span className="text-sm font-bold text-slate-200 uppercase tracking-tight block">
                Sérgio Bernal
              </span>
              <span className="text-[10px] font-mono text-emerald-500 font-medium block">
                22 de Agosto, 2026
              </span>
            </div>
          </header>

          {/* Central main layout splits */}
          <div className="flex-1 p-6 sm:p-8">
            <div className={`grid grid-cols-1 ${activeTab === "register" ? "xl:grid-cols-[1fr_320px]" : "grid-cols-1"} gap-8 items-start`}>
              
              {/* Form panel */}
              <div className="min-w-0">
                {activeTab === "register" ? (
                  <RegistrationWizard 
                    step={step}
                    setStep={setStep}
                    redeSupermercado={redeSupermercado}
                    setRedeSupermercado={setRedeSupermercado}
                    responsavel={responsavel}
                    setResponsavel={setResponsavel}
                    cpfResponsavel={cpfResponsavel}
                    setCpfResponsavel={setCpfResponsavel}
                    celular={celular}
                    setCelular={setCelular}
                    atletas={atletas}
                    setAtletas={setAtletas}
                    convidados={convidados}
                    setConvidados={setConvidados}
                    completedRegistration={completedRegistration}
                    setCompletedRegistration={setCompletedRegistration}
                    editingRegistrationId={editingRegistrationId}
                    setEditingRegistrationId={setEditingRegistrationId}
                    onSuccess={handleRegistrationSuccess}
                    onOpenAdmin={() => setActiveTab("admin")}
                  />
                ) : (
                  <AdminPanel 
                    onBack={() => setActiveTab("register")}
                    onViewVoucher={(reg) => setSelectedVoucherReg(reg)}
                    onEdit={(reg) => {
                      // Load reg details into state
                      setRedeSupermercado(reg.redeSupermercado);
                      setResponsavel(reg.responsavel);
                      setCpfResponsavel(reg.cpfResponsavel);
                      setCelular(reg.celular);
                      
                      // padding athletes to be 12 items
                      const loadedAthletes = Array.from({ length: 12 }, (_, i) => {
                        return reg.atletas[i] || { nome: "", cpf: "" };
                      });
                      setAtletas(loadedAthletes);
                      setConvidados(reg.convidados);
                      setEditingRegistrationId(reg.id);
                      setCompletedRegistration(null);
                      setStep(2); // Go directly to Step 2
                      setActiveTab("register"); // Switch to register tab
                    }}
                  />
                )}
              </div>

              {/* LIVE TICKET PREVIEW PANEL (Desktop only, xl breakpoint matches design blueprint) */}
              {activeTab === "register" && (
                <div className="hidden xl:block space-y-4 shrink-0 no-print">
                  <p className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-bold pl-1">
                    Visualização em Tempo Real
                  </p>

                  {/* Thermal voucher style preview */}
                  <div className="w-[320px] bg-white text-slate-900 rounded-2xl p-6 shadow-2xl relative font-sans border border-slate-200 overflow-hidden select-none">
                    
                    {/* Thermal Jagged Cut Effect */}
                    <div className="absolute top-0 left-0 right-0 h-1.5 bg-repeat-x" style={{ backgroundImage: "linear-gradient(135deg, #020617 25%, transparent 25%), linear-gradient(225deg, #020617 25%, transparent 25%)", backgroundSize: "6px 6px" }}></div>

                    {/* Header */}
                    <div className="text-center pt-3 pb-4 border-b border-dashed border-slate-300">
                      <span className="text-[8px] font-mono tracking-widest uppercase bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold">
                        VOUCHER DE INSCRIÇÃO OFICIAL
                      </span>
                      <h4 className="text-sm font-display font-extrabold uppercase mt-2 tracking-tight text-slate-900 leading-none">
                        Ticket Técnico
                      </h4>
                      <p className="text-[10px] font-mono font-bold text-slate-800 tracking-wider mt-1.5">
                        {completedRegistration?.protocolo || "NET-2026-####"}
                      </p>
                    </div>

                    {/* Event Metadata */}
                    <div className="py-3 border-b border-dashed border-slate-300 text-[10px] space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-semibold font-mono uppercase">Evento:</span>
                        <span className="text-slate-800 font-bold uppercase">Etapa NETFEIRA</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500 font-semibold font-mono uppercase">Data Ref:</span>
                        <span className="text-slate-800 font-bold">22/08/2026</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-500 font-semibold font-mono uppercase">Status:</span>
                        {step === 1 && (
                          <span className="text-[8px] font-bold text-rose-600 uppercase bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200">
                            Aguardando Responsável
                          </span>
                        )}
                        {step === 2 && (
                          <span className="text-[8px] font-bold text-amber-600 uppercase bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                            Atletas ({atletas.filter(a => a.nome.trim()).length}/12)
                          </span>
                        )}
                        {step === 3 && (
                          <span className="text-[8px] font-bold text-blue-600 uppercase bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                            Convidados ({convidados.length}/6)
                          </span>
                        )}
                        {step === 4 && (
                          <span className="text-[8px] font-bold text-emerald-600 uppercase bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            Inscrição Homologada
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Team live details */}
                    <div className="py-3 border-b border-dashed border-slate-300 text-[10px] space-y-2">
                      <div className="space-y-0.5">
                        <span className="text-slate-500 block font-semibold text-[9px] uppercase font-mono">Rede Supermercado:</span>
                        <span className="text-slate-900 font-bold block truncate">
                          {redeSupermercado.trim() || "(Aguardando dados)"}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-slate-500 block font-semibold text-[9px] uppercase font-mono">Resp. Técnico:</span>
                        <span className="text-slate-900 font-semibold block truncate">
                          {responsavel.trim() || "(Aguardando dados)"}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-slate-500 block font-semibold text-[9px] uppercase font-mono">Celular:</span>
                        <span className="text-slate-800 font-mono block">
                          {celular || "(Aguardando dados)"}
                        </span>
                      </div>
                    </div>

                    {/* Brief dynamic list of athletes */}
                    <div className="py-3 text-[10px] border-b border-dashed border-slate-300 space-y-1">
                      <span className="text-slate-500 block font-semibold text-[9px] uppercase font-mono mb-1">Jogadores Preenchidos:</span>
                      <div className="space-y-1 max-h-[120px] overflow-y-auto pr-1">
                        {atletas.filter(a => a.nome.trim()).length === 0 ? (
                          <p className="text-slate-400 italic text-[9px]">Aguardando preenchimento da lista...</p>
                        ) : (
                          atletas.map((at, idx) => {
                            if (!at.nome.trim()) return null;
                            return (
                              <div key={idx} className="flex justify-between font-mono text-[9px] border-b border-slate-50 pb-0.5 last:border-b-0">
                                <span className="text-slate-800 truncate max-w-[150px]">
                                  {idx + 1}. {at.nome}
                                </span>
                                <span className="text-slate-500 text-[8px]">{at.cpf || "CPF pendente"}</span>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                    {/* Signatures simulation */}
                    <div className="pt-4 text-center">
                      <div className="border-b border-slate-300 w-3/4 mx-auto"></div>
                      <p className="text-[8px] text-slate-500 uppercase font-mono tracking-wide mt-1.5 font-bold">
                        Sérgio Bernal • Coordenação Geral
                      </p>
                    </div>

                    {/* Thermal Jagged Cut Effect Bottom */}
                    <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-repeat-x" style={{ backgroundImage: "linear-gradient(45deg, #020617 25%, transparent 25%), linear-gradient(135deg, #020617 25%, transparent 25%)", backgroundSize: "6px 6px" }}></div>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Footer inside main content pane */}
          <footer className="p-6 border-t border-slate-900 text-center space-y-1.5 no-print shrink-0 bg-slate-900/10 mt-auto">
            <p className="text-xs text-slate-500">
              7ª Copa Entre Redes De Marchi 2026 • Todos os direitos reservados.
            </p>
            <p className="text-[10px] text-slate-600 font-mono">
              Plataforma oficial homologada para a Etapa NETFEIRA sob coordenação de Sérgio Bernal.
            </p>
          </footer>

        </main>

      </div>

      {/* Voucher Thermal Ticket Overlay Modal */}
      {selectedVoucherReg && (
        <Voucher 
          registration={selectedVoucherReg}
          onClose={() => setSelectedVoucherReg(null)}
        />
      )}

    </div>
  );
}
