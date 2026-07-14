import React, { useRef } from "react";
import { TeamRegistration } from "../types";
import { Printer, X, FileText, Calendar, User, ShieldCheck } from "lucide-react";

interface VoucherProps {
  registration: TeamRegistration;
  onClose: () => void;
}

export default function Voucher({ registration, onClose }: VoucherProps) {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 no-print overflow-y-auto">
      {/* Container of the Modal */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col my-8">
        
        {/* Header (No-Print) */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-emerald-400" />
            <h3 className="font-display font-medium text-slate-100">Visualizar Voucher Oficial</h3>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 transition-colors p-1 hover:bg-slate-800 rounded-lg"
            title="Fechar"
            id="btn-close-voucher-top"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar (No-Print) */}
        <div className="p-4 bg-slate-900/50 border-b border-slate-800 flex justify-between items-center gap-2">
          <p className="text-xs text-slate-400">
            Pressione para imprimir ou salvar como PDF. Ajuste para orientação Retrato.
          </p>
          <button
            onClick={handlePrint}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-emerald-950/20 text-sm cursor-pointer whitespace-nowrap"
            id="btn-print-voucher"
          >
            <Printer className="w-4 h-4" />
            Imprimir Voucher
          </button>
        </div>

        {/* Thermal Ticket Container */}
        <div className="p-6 overflow-y-auto flex-1 max-h-[70vh] bg-slate-950/40">
          
          {/* Real printable element */}
          <div 
            ref={printRef}
            className="bg-white text-slate-950 p-6 sm:p-8 rounded-lg shadow-md mx-auto max-w-sm border border-slate-200 relative font-sans print:border-0 print:shadow-none print:p-0 overflow-hidden"
            style={{ minHeight: "297mm", width: "100%", maxWidth: "85mm", boxSizing: "border-box" }}
          >
            {/* Watermark for drafts */}
            {registration.atletas.length < 12 && (
              <div className="absolute top-[35%] left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-[22deg] text-rose-500/10 font-black text-3xl select-none pointer-events-none uppercase tracking-widest font-mono text-center border-4 border-dashed border-rose-500/10 px-4 py-2 rounded-xl whitespace-nowrap z-40">
                Rascunho Incompleto
              </div>
            )}

            {/* Ticket Header Jagged Border Effect (Print-only & Screen) */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-repeat-x" style={{ backgroundImage: "linear-gradient(135deg, #1e293b 25%, transparent 25%), linear-gradient(225deg, #1e293b 25%, transparent 25%)", backgroundSize: "8px 8px" }}></div>
            
            {/* Header */}
            <div className="text-center pt-4 pb-6 border-b border-dashed border-slate-400">
              <span className="text-[10px] font-mono tracking-widest uppercase bg-slate-100 px-2.5 py-1 rounded text-slate-600 font-bold">
                COPA ENTRE REDES DE MARCHI
              </span>
              <h2 className="text-lg font-display font-bold uppercase mt-3 tracking-tight text-slate-900">
                Voucher de Inscrição Oficial
              </h2>
              <p className="text-xs font-semibold text-emerald-700 mt-1 uppercase font-display">
                7ª Copa Entre Redes De Marchi 2026
              </p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">
                Etapa NETFEIRA
              </p>
            </div>

            {/* Event Info */}
            <div className="py-4 border-b border-dashed border-slate-400 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600 uppercase font-mono font-bold">Coordenação:</span>
                <span className="text-slate-900 font-bold">Sérgio Bernal</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 uppercase font-mono font-bold">Ref. do Evento:</span>
                <span className="text-slate-900 font-bold">22 de Agosto de 2026</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 uppercase font-mono font-bold">Data Emissão:</span>
                <span className="text-slate-900 font-mono">
                  {new Date(registration.createdAt).toLocaleDateString("pt-BR")} às {new Date(registration.createdAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>

            {/* Protocol barcode simulation */}
            <div className="py-5 text-center bg-slate-50 my-4 rounded border border-slate-200">
              <div className="font-mono text-base font-extrabold tracking-[0.25em] text-slate-900">
                {registration.protocolo}
              </div>
              <div className="w-48 h-8 bg-slate-900 mx-auto mt-2 relative flex items-center justify-between px-2 overflow-hidden opacity-90">
                {/* Simulated barcode bars */}
                {Array.from({ length: 28 }).map((_, i) => (
                  <div 
                    key={i} 
                    className="bg-white h-full" 
                    style={{ 
                      width: `${(i % 3 === 0 ? 3 : i % 2 === 0 ? 1 : 2)}px`,
                      opacity: i % 5 === 0 ? 0.3 : 1 
                    }}
                  />
                ))}
              </div>
              <p className="text-[10px] text-slate-500 uppercase font-mono tracking-wider mt-1.5">
                Código de Autenticidade Único
              </p>
            </div>

            {/* Team Info */}
            <div className="py-4 border-b border-dashed border-slate-400 text-xs space-y-2">
              <div className="text-[10px] text-slate-500 uppercase font-mono font-bold">Dados da Equipe</div>
              <div className="flex justify-between">
                <span className="text-slate-600">Rede:</span>
                <span className="text-slate-900 font-bold text-right max-w-[180px] truncate">{registration.redeSupermercado}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Resp. Técnico:</span>
                <span className="text-slate-900 font-bold text-right max-w-[180px] truncate">{registration.responsavel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">CPF:</span>
                <span className="text-slate-900 font-mono font-medium">{registration.cpfResponsavel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Celular:</span>
                <span className="text-slate-900 font-mono font-medium">{registration.celular}</span>
              </div>
            </div>

            {/* Athletes List */}
            <div className="py-4 border-b border-dashed border-slate-400 text-xs">
              <div className="text-[10px] text-slate-500 uppercase font-mono font-bold mb-2">
                {registration.atletas.length < 12 
                  ? `Atletas Cadastrados (${registration.atletas.length} de 12 - Rascunho)`
                  : "Atletas Inscritos (12 Obrigatórios)"
                }
              </div>
              
              {registration.atletas.length < 12 && (
                <div className="text-[9px] bg-amber-50 text-amber-800 p-2 rounded border border-amber-200 text-center font-bold mb-2.5 uppercase font-mono leading-tight">
                  ⚠️ INSCRIÇÃO PENDENTE DE ATLETAS. É OBRIGATÓRIO PREENCHER 12 ATLETAS PARA PARTICIPAR DA COPA.
                </div>
              )}

              <div className="space-y-1 font-mono text-[11px]">
                {registration.atletas.map((at, index) => (
                  <div key={index} className="flex justify-between border-b border-slate-100 pb-0.5 last:border-b-0">
                    <span className="text-slate-800 max-w-[150px] truncate font-sans">
                      {String(index + 1).padStart(2, "0")}. {at.nome}
                    </span>
                    <span className="text-slate-600 font-mono text-[10px] whitespace-nowrap">
                      {at.cpf}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Guests List (if any) */}
            {registration.convidados.length > 0 && (
              <div className="py-4 border-b border-dashed border-slate-400 text-xs">
                <div className="text-[10px] text-slate-500 uppercase font-mono font-bold mb-2">
                  Convidados Extras ({registration.convidados.length})
                </div>
                <div className="space-y-1 font-mono text-[11px]">
                  {registration.convidados.map((g, index) => (
                    <div key={index} className="flex justify-between border-b border-slate-100 pb-0.5 last:border-b-0">
                      <span className="text-slate-800 max-w-[150px] truncate font-sans">
                        C{index + 1}. {g.nome}
                      </span>
                      <span className="text-slate-600 font-mono text-[10px] whitespace-nowrap">
                        {g.cpf || "HOMOLOGADO"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Terms of acceptance built-in statement */}
            <div className="py-4 text-[9px] text-slate-500 text-center leading-relaxed">
              Inscrição homologada em concordância automática com o regulamento oficial e diretrizes da Copa Entre Redes De Marchi. Os dados fornecidos são confidenciais e destinados exclusivamente para a organização esportiva.
            </div>

            {/* Signature Fields */}
            <div className="pt-8 pb-4 space-y-8">
              {/* Resp. Tecnico Signature */}
              <div className="text-center">
                <div className="border-b border-slate-400 w-4/5 mx-auto h-5"></div>
                <div className="text-[10px] font-bold text-slate-800 mt-1 uppercase max-w-[220px] mx-auto truncate">
                  {registration.responsavel}
                </div>
                <div className="text-[9px] text-slate-500 uppercase font-mono">
                  Responsável Técnico / Equipe
                </div>
              </div>

              {/* Bernal Signature */}
              <div className="text-center">
                <div className="border-b border-slate-400 w-4/5 mx-auto h-5"></div>
                <div className="text-[10px] font-bold text-slate-800 mt-1 uppercase">
                  Sérgio Bernal
                </div>
                <div className="text-[9px] text-slate-500 uppercase font-mono">
                  Coordenador Geral - De Marchi Brasil / Netfeira
                </div>
              </div>
            </div>

            {/* Ticket Footer Jagged Border Effect */}
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-repeat-x" style={{ backgroundImage: "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(135deg, #1e293b 25%, transparent 25%)", backgroundSize: "8px 8px" }}></div>
          </div>
          
        </div>

        {/* Footer (No-Print) */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end gap-2">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-slate-100 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            id="btn-close-voucher-bottom"
          >
            Fechar Janela
          </button>
        </div>

      </div>

      {/* Styled pure CSS for printing directly on white paper */}
      <style>{`
        @media print {
          /* Hide absolutely everything else */
          body * {
            visibility: hidden;
            background: white !important;
            color: black !important;
          }
          /* Only make printRef contents visible */
          div.fixed {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            display: block !important;
            width: 100% !important;
            height: auto !important;
            overflow: visible !important;
          }
          div.fixed * {
            visibility: hidden;
          }
          /* Re-enable only printRef and children */
          div.fixed div {
            box-shadow: none !important;
            border: none !important;
          }
          div.fixed div[ref], 
          div.fixed div:has(> .border-b) {
            /* This is our printed ticket */
            visibility: visible !important;
          }
          /* Select the ticket layout to show */
          div.fixed div:nth-child(3), 
          div.fixed div:nth-child(3) * {
            visibility: visible !important;
          }
          /* Custom overrides for thermal paper feel */
          .print-ticket-box {
            border: none !important;
            width: 80mm !important;
            max-width: 80mm !important;
            padding: 5mm !important;
            box-shadow: none !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
