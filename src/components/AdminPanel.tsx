import React, { useState, useEffect } from "react";
import { TeamRegistration, AuditLog } from "../types";
import { 
  getRegistrations, 
  getAuditLogs, 
  addAuditLog, 
  deleteRegistration 
} from "../lib/storage";
import { 
  Search, 
  Download, 
  Ticket, 
  Trash2, 
  History, 
  Eye, 
  ArrowLeft, 
  Database, 
  Lock, 
  Users, 
  Layers, 
  ChevronRight,
  LogOut,
  Calendar,
  Edit
} from "lucide-react";

interface AdminPanelProps {
  onBack: () => void;
  onViewVoucher: (reg: TeamRegistration) => void;
  onEdit?: (reg: TeamRegistration) => void;
}

export default function AdminPanel({ onBack, onViewVoucher, onEdit }: AdminPanelProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [loginError, setLoginError] = useState<string>("");
  
  const [registrations, setRegistrations] = useState<TeamRegistration[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [selectedReg, setSelectedReg] = useState<TeamRegistration | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  
  // Tab control inside admin panel
  const [activeSubTab, setActiveSubTab] = useState<"teams" | "logs">("teams");

  // Load data on mount
  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  const loadData = () => {
    setRegistrations(getRegistrations());
    setLogs(getAuditLogs());
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim().toLowerCase() === "bernal2026") {
      setIsAuthenticated(true);
      setLoginError("");
      addAuditLog("Acesso ao Painel", "Administrador efetuou login com sucesso no painel de controle.");
    } else {
      setLoginError("Senha incorreta. Tente novamente.");
      addAuditLog("Tentativa de Login Falhou", "Incorreta tentativa de senha fornecida para o painel.");
    }
  };

  const handleLogout = () => {
    addAuditLog("Logout do Painel", "Administrador efetuou logout.");
    setIsAuthenticated(false);
    setPasswordInput("");
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Tem certeza que deseja excluir a inscrição da equipe "${name}"? Esta ação é irreversível.`)) {
      deleteRegistration(id);
      loadData();
      if (selectedReg && selectedReg.id === id) {
        setSelectedReg(null);
      }
    }
  };

  const exportToCSV = () => {
    if (registrations.length === 0) {
      alert("Nenhum registro para exportar.");
      return;
    }

    // Header row
    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Include BOM for proper Excel encoding of Portuguese accents
    csvContent += "Protocolo;Rede de Supermercado;Responsável;CPF Responsável;Celular;Data de Inscrição;Tipo de Membro;Posição/Número;Nome Completo;CPF Membro\n";

    registrations.forEach(reg => {
      // Format date
      const formattedDate = new Date(reg.createdAt).toLocaleDateString("pt-BR") + " " + new Date(reg.createdAt).toLocaleTimeString("pt-BR");
      
      // 1. Add representative row
      csvContent += `"${reg.protocolo}";"${reg.redeSupermercado}";"${reg.responsavel}";"${reg.cpfResponsavel}";"${reg.celular}";"${formattedDate}";"Responsável Técnico";"1";"${reg.responsavel}";"${reg.cpfResponsavel}"\n`;

      // 2. Add athletes
      reg.atletas.forEach((at, index) => {
        csvContent += `"${reg.protocolo}";"${reg.redeSupermercado}";"${reg.responsavel}";"${reg.cpfResponsavel}";"${reg.celular}";"${formattedDate}";"Atleta";"${index + 1}";"${at.nome}";"${at.cpf}"\n`;
      });

      // 3. Add guests
      reg.convidados.forEach((g, index) => {
        csvContent += `"${reg.protocolo}";"${reg.redeSupermercado}";"${reg.responsavel}";"${reg.cpfResponsavel}";"${reg.celular}";"${formattedDate}";"Convidado Extra";"${index + 1}";"${g.nome}";"${g.cpf || "HOMOLOGADO"}"\n`;
      });
    });

    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Copa_DeMarchi_NETFEIRA_Export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addAuditLog("Exportação de Dados CSV", `Exportação consolidada realizada contendo ${registrations.length} equipes.`);
  };

  // Filter registrations based on search query
  const filteredRegistrations = registrations.filter(reg => {
    const q = searchQuery.toLowerCase();
    return (
      reg.redeSupermercado.toLowerCase().includes(q) ||
      reg.responsavel.toLowerCase().includes(q) ||
      reg.protocolo.toLowerCase().includes(q) ||
      reg.celular.includes(q)
    );
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden">
          {/* Subtle decorative glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gradient-to-r from-transparent via-emerald-500 to-transparent"></div>
          
          <div className="text-center mb-6">
            <div className="mx-auto w-12 h-12 bg-slate-950 rounded-xl flex items-center justify-center border border-slate-800 mb-4">
              <Lock className="w-6 h-6 text-emerald-400" />
            </div>
            <h2 className="text-xl font-display font-semibold text-slate-100">Painel Restrito</h2>
            <p className="text-xs text-slate-400 mt-1">
              Forneça a senha da coordenação para gerenciar inscrições.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5 font-bold">
                Senha de Acesso
              </label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Insira a senha do coordenador"
                className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-600 focus:outline-none transition-all text-sm font-sans"
                id="admin-password-input"
                required
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-400 bg-rose-950/20 border border-rose-900/30 rounded-lg px-3 py-2">
                {loginError}
              </p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onBack}
                className="flex-1 bg-slate-950 hover:bg-slate-800 text-slate-300 font-medium py-2.5 px-4 rounded-xl border border-slate-800 transition-all text-sm cursor-pointer flex items-center justify-center gap-1.5"
                id="btn-cancel-admin"
              >
                <ArrowLeft className="w-4 h-4" />
                Voltar
              </button>
              <button
                type="submit"
                className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2.5 px-4 rounded-xl transition-all text-sm shadow-lg shadow-emerald-950/20 cursor-pointer"
                id="btn-login-admin"
              >
                Acessar
              </button>
            </div>
          </form>

          <div className="mt-8 text-center text-[10px] text-slate-500">
            Senha padrão da Etapa NETFEIRA sob coordenação do Bernal.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Admin Subheader Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-950/30 border border-emerald-500/20 rounded-xl flex items-center justify-center">
            <Database className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-lg font-display font-semibold text-slate-100">Painel de Controle</h2>
            <p className="text-xs text-slate-400">
              Coordenação: <span className="font-semibold text-slate-200">Sérgio Bernal</span> • De Marchi Brasil / Netfeira
            </p>
          </div>
        </div>

        {/* Quick Tabs & Logout */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveSubTab("teams")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === "teams" 
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                : "bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-900"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Equipes ({registrations.length})
          </button>
          
          <button
            onClick={() => setActiveSubTab("logs")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === "logs" 
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                : "bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-900"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Logs de Auditoria
          </button>

          <button
            onClick={handleLogout}
            className="p-2 bg-slate-950 hover:bg-rose-950/20 text-slate-400 hover:text-rose-400 rounded-xl border border-slate-900 hover:border-rose-900/20 transition-all cursor-pointer"
            title="Sair do Painel"
          >
            <LogOut className="w-4 h-4" />
          </button>

          <button
            onClick={onBack}
            className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-slate-300 font-medium rounded-xl border border-slate-800 transition-all text-xs cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Inscrição
          </button>
        </div>
      </div>

      {activeSubTab === "teams" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main List Column */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Search and Action Bar */}
            <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por rede, responsável ou protocolo..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl pl-10 pr-4 py-2 text-slate-200 placeholder-slate-600 focus:outline-none transition-all text-xs"
                />
              </div>

              <button
                onClick={exportToCSV}
                className="w-full sm:w-auto bg-slate-950 hover:bg-slate-800 text-emerald-400 font-semibold border border-slate-800 hover:border-emerald-500/20 py-2 px-4 rounded-xl flex items-center justify-center gap-2 transition-all text-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Exportar CSV Consolido
              </button>
            </div>

            {/* List */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
              {filteredRegistrations.length === 0 ? (
                <div className="p-8 text-center text-slate-500 space-y-2">
                  <p className="text-sm">Nenhuma inscrição encontrada.</p>
                  <p className="text-xs text-slate-600">Altere o termo de pesquisa ou crie uma nova equipe.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-950 border-b border-slate-800 text-[10px] uppercase font-mono tracking-wider text-slate-400">
                        <th className="py-3.5 px-4 font-bold">Protocolo</th>
                        <th className="py-3.5 px-4 font-bold">Rede de Supermercado</th>
                        <th className="py-3.5 px-4 font-bold">Responsável</th>
                        <th className="py-3.5 px-4 font-bold text-center">Atletas / Extras</th>
                        <th className="py-3.5 px-4 text-right font-bold">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-xs">
                      {filteredRegistrations.map((reg) => (
                        <tr 
                          key={reg.id}
                          className={`hover:bg-slate-800/30 transition-colors cursor-pointer ${selectedReg?.id === reg.id ? "bg-slate-800/40" : ""}`}
                          onClick={() => setSelectedReg(reg)}
                        >
                          <td className="py-4 px-4 font-mono font-semibold text-emerald-400">
                            {reg.protocolo}
                          </td>
                          <td className="py-4 px-4">
                            <div className="font-semibold text-slate-100">{reg.redeSupermercado}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{reg.celular}</div>
                          </td>
                          <td className="py-4 px-4 text-slate-300">
                            {reg.responsavel}
                          </td>
                          <td className="py-4 px-4 text-center">
                            <div className="inline-flex items-center gap-1.5">
                              <span className="bg-emerald-950/40 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-mono font-semibold border border-emerald-500/10">
                                {reg.atletas.length} Atletas
                              </span>
                              {reg.convidados.length > 0 && (
                                <span className="bg-blue-950/40 text-blue-400 px-2 py-0.5 rounded text-[10px] font-mono font-semibold border border-blue-500/10">
                                  +{reg.convidados.length} Conv.
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1">
                              <button
                                onClick={() => setSelectedReg(reg)}
                                className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-lg transition-colors"
                                title="Ver Detalhes"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {onEdit && (
                                <button
                                  onClick={() => onEdit(reg)}
                                  className="p-1.5 hover:bg-slate-800 text-amber-400 hover:text-amber-300 rounded-lg transition-colors"
                                  title="Editar Inscrição"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                onClick={() => onViewVoucher(reg)}
                                className="p-1.5 hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 rounded-lg transition-colors"
                                title="Visualizar Voucher"
                              >
                                <Ticket className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(reg.id, reg.redeSupermercado)}
                                className="p-1.5 hover:bg-rose-950/30 text-rose-500 hover:text-rose-400 rounded-lg transition-colors"
                                title="Excluir Inscrição"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Details Sidebar Column */}
          <div className="lg:col-span-1">
            {selectedReg ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-5 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                
                {/* Team detail header */}
                <div className="flex items-start justify-between gap-2 pb-4 border-b border-slate-800">
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/10">
                      {selectedReg.protocolo}
                    </span>
                    <h3 className="text-base font-display font-semibold text-slate-100 mt-2">
                      {selectedReg.redeSupermercado}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Inscrição em {new Date(selectedReg.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <button
                    onClick={() => onViewVoucher(selectedReg)}
                    className="p-2 bg-emerald-950/20 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 rounded-xl transition-all"
                    title="Imprimir Voucher"
                  >
                    <Ticket className="w-4 h-4" />
                  </button>
                </div>

                {/* Technical Leader Contacts */}
                <div className="space-y-2 text-xs">
                  <h4 className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">Responsável Técnico</h4>
                  <div className="bg-slate-950/50 rounded-xl p-3 border border-slate-800 space-y-1.5">
                    <p className="text-slate-200 font-semibold">{selectedReg.responsavel}</p>
                    <p className="text-slate-400 font-mono text-[11px]">CPF: {selectedReg.cpfResponsavel}</p>
                    <p className="text-slate-400 font-mono text-[11px]">Celular: {selectedReg.celular}</p>
                  </div>
                </div>

                {/* Athletes list (12) */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                    Atletas da Equipe (12)
                  </h4>
                  <div className="max-h-[220px] overflow-y-auto space-y-1 bg-slate-950/40 p-2 rounded-xl border border-slate-800/80">
                    {selectedReg.atletas.map((at, idx) => (
                      <div key={idx} className="flex justify-between items-center text-[11px] p-1.5 bg-slate-950/60 rounded border border-slate-900 hover:border-slate-800">
                        <span className="text-slate-300 font-medium truncate max-w-[120px]">
                          {idx + 1}. {at.nome}
                        </span>
                        <span className="text-slate-500 font-mono text-[10px]">
                          {at.cpf}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Guests list */}
                {selectedReg.convidados.length > 0 ? (
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                      Convidados Extras ({selectedReg.convidados.length})
                    </h4>
                    <div className="space-y-1 bg-slate-950/40 p-2 rounded-xl border border-slate-800/80">
                      {selectedReg.convidados.map((g, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[11px] p-1.5 bg-slate-950/60 rounded border border-slate-900">
                          <span className="text-slate-300 font-medium truncate max-w-[120px]">
                            {idx + 1}. {g.nome}
                          </span>
                          <span className="text-slate-500 font-mono text-[10px]">
                            {g.cpf || "HOMOLOGADO"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 italic bg-slate-950/30 p-2.5 rounded-xl border border-slate-800/40 text-center">
                    Nenhum convidado extra cadastrado.
                  </p>
                )}

                {/* Edit / Complete Registration Button */}
                {onEdit && (
                  <button
                    onClick={() => onEdit(selectedReg)}
                    className="w-full bg-amber-600/10 hover:bg-amber-600/20 text-amber-400 hover:text-amber-300 border border-amber-500/20 py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all text-xs cursor-pointer font-semibold mt-4 shadow-lg shadow-amber-950/10"
                  >
                    <Edit className="w-4 h-4" />
                    Editar / Continuar Inscrição
                  </button>
                )}
              </div>
            ) : (
              <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-8 text-center text-slate-500 space-y-3 h-full flex flex-col justify-center items-center">
                <Users className="w-8 h-8 text-slate-700" />
                <div>
                  <h3 className="font-display font-medium text-slate-300">Nenhuma Selecionada</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-[200px] mx-auto">
                    Clique em uma equipe na tabela para inspecionar seus atletas e convidados.
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>
      ) : (
        /* Audit Logs Sub-panel */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-mono uppercase tracking-wider text-slate-200 font-bold">Logs de Auditoria Interna</h3>
              <p className="text-xs text-slate-500 mt-0.5">Ações registradas de auditoria e conformidade da Etapa Netfeira.</p>
            </div>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-1 rounded">
              {logs.length} eventos
            </span>
          </div>

          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {logs.map((log) => (
              <div 
                key={log.id} 
                className="p-3 bg-slate-950/60 rounded-xl border border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:border-slate-800 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono uppercase tracking-wide ${
                      log.action === "Inscrição Realizada" 
                        ? "bg-emerald-950 text-emerald-400 border border-emerald-500/10" 
                        : log.action === "Acesso ao Painel"
                        ? "bg-blue-950 text-blue-400 border border-blue-500/10"
                        : log.action === "Exclusão de Inscrição"
                        ? "bg-rose-950 text-rose-400 border border-rose-500/10"
                        : "bg-slate-900 text-slate-400"
                    }`}>
                      {log.action}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">{log.details}</span>
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 font-mono whitespace-nowrap self-end sm:self-auto flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-600" />
                  {new Date(log.timestamp).toLocaleDateString("pt-BR")} {new Date(log.timestamp).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
