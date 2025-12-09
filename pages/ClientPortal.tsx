
import React, { useState } from 'react';
import { useRepairs } from '../App';
import { RepairStatus, DeviceOS, RepairTicket } from '../types';
import { Search, ClipboardList, Activity, Check, Smartphone, ArrowRight, FileText, AlertTriangle } from 'lucide-react';

type Tab = 'home' | 'request' | 'track';

export default function ClientPortal() {
  const { addTicket, tickets } = useRepairs();
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [trackingId, setTrackingId] = useState('');
  const [trackedTicket, setTrackedTicket] = useState<RepairTicket | null>(null);
  
  // Form State
  const [formData, setFormData] = useState({
    customerName: '',
    deviceModel: '',
    os: DeviceOS.ANDROID,
    issueDescription: '',
    contact: ''
  });
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  // --- Actions ---

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = crypto.randomUUID().substring(0, 8).toUpperCase(); // Shorter ID for UX
    
    const newTicket: RepairTicket = {
      id: newId,
      customerName: formData.customerName,
      deviceModel: formData.deviceModel,
      os: formData.os as DeviceOS,
      issueDescription: formData.issueDescription,
      status: RepairStatus.QUOTE_REQUESTED,
      createdAt: new Date().toISOString(),
      notes: `Contato: ${formData.contact}`,
      chatHistory: []
    };
    
    addTicket(newTicket);
    setSubmittedId(newId);
  };

  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Re-find ticket from latest state
    const found = tickets.find(t => t.id.toLowerCase() === trackingId.toLowerCase());
    setTrackedTicket(found || null);
  };

  // --- Views ---

  if (activeTab === 'home') {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <div className="text-center py-12">
          <h1 className="text-4xl font-extrabold text-slate-800 mb-4">Portal do Cliente</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Bem-vindo à TechFix AI. Aqui você pode solicitar orçamentos, abrir pedidos de manutenção e acompanhar o status do seu aparelho em tempo real.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <button 
            onClick={() => setActiveTab('request')}
            className="group bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-blue-300 transition-all text-left flex flex-col items-start"
          >
            <div className="p-4 bg-blue-100 text-blue-600 rounded-xl mb-6 group-hover:scale-110 transition-transform">
              <ClipboardList size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Solicitar Orçamento</h2>
            <p className="text-slate-500 mb-6">Abra um novo pedido de manutenção ou solicite uma cotação para o conserto do seu dispositivo.</p>
            <span className="text-blue-600 font-semibold flex items-center">
              Começar <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>

          <button 
            onClick={() => setActiveTab('track')}
            className="group bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:shadow-xl hover:border-green-300 transition-all text-left flex flex-col items-start"
          >
            <div className="p-4 bg-green-100 text-green-600 rounded-xl mb-6 group-hover:scale-110 transition-transform">
              <Activity size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Acompanhar Reparo</h2>
            <p className="text-slate-500 mb-6">Já tem um aparelho conosco? Digite seu código de serviço para ver o status em tempo real.</p>
            <span className="text-green-600 font-semibold flex items-center">
              Rastrear <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'request') {
    return (
      <div className="max-w-2xl mx-auto">
        <button onClick={() => setActiveTab('home')} className="mb-6 flex items-center text-slate-500 hover:text-blue-600 transition">
          <ArrowRight className="rotate-180 mr-2" size={20} /> Voltar ao início
        </button>

        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
          <div className="bg-blue-600 p-6 text-white">
            <h2 className="text-2xl font-bold">Solicitação de Manutenção</h2>
            <p className="text-blue-100 opacity-90">Preencha os dados abaixo para receber um orçamento.</p>
          </div>
          
          <div className="p-8">
            {submittedId ? (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check size={40} />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Solicitação Recebida!</h3>
                <p className="text-slate-600 mb-6">Seu código de rastreio é:</p>
                <div className="bg-slate-100 border-2 border-dashed border-slate-300 p-4 rounded-xl text-3xl font-mono font-bold text-slate-800 mb-6 select-all">
                  {submittedId}
                </div>
                <p className="text-sm text-slate-500 mb-8">Guarde este código para acompanhar o status do reparo.</p>
                <button 
                  onClick={() => {
                    setSubmittedId(null);
                    setFormData({ customerName: '', deviceModel: '', os: DeviceOS.ANDROID, issueDescription: '', contact: '' });
                    setActiveTab('home');
                  }}
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  Voltar ao Início
                </button>
              </div>
            ) : (
              <form onSubmit={handleRequestSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Seu Nome</label>
                  <input required type="text" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={formData.customerName} onChange={e => setFormData({...formData, customerName: e.target.value})} />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Contato (Telefone/Email)</label>
                  <input required type="text" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                    value={formData.contact} onChange={e => setFormData({...formData, contact: e.target.value})} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Modelo do Aparelho</label>
                    <input required type="text" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" 
                      placeholder="Ex: iPhone 11"
                      value={formData.deviceModel} onChange={e => setFormData({...formData, deviceModel: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                    <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      value={formData.os} onChange={e => setFormData({...formData, os: e.target.value as DeviceOS})}>
                      <option value={DeviceOS.ANDROID}>Android</option>
                      <option value={DeviceOS.IOS}>iPhone (iOS)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">O que está acontecendo?</label>
                  <textarea required rows={4} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none" 
                    placeholder="Descreva o problema..."
                    value={formData.issueDescription} onChange={e => setFormData({...formData, issueDescription: e.target.value})} />
                </div>

                <button type="submit" className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl">
                  Enviar Solicitação
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Tracking View
  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={() => setActiveTab('home')} className="mb-6 flex items-center text-slate-500 hover:text-blue-600 transition">
        <ArrowRight className="rotate-180 mr-2" size={20} /> Voltar ao início
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
          <Activity className="mr-3 text-blue-600" /> Rastreamento em Tempo Real
        </h2>
        
        <form onSubmit={handleTrackSearch} className="flex gap-4 mb-8">
          <input 
            type="text" 
            placeholder="Digite o código do serviço (ID)" 
            className="flex-1 px-6 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg uppercase font-mono"
            value={trackingId}
            onChange={e => setTrackingId(e.target.value)}
          />
          <button type="submit" className="bg-blue-600 text-white px-8 py-3 rounded-xl font-medium hover:bg-blue-700 transition">
            Buscar
          </button>
        </form>

        {trackedTicket ? (
          <div className="animate-fade-in">
            <div className="flex items-center justify-between bg-slate-50 p-6 rounded-xl border border-slate-100 mb-8">
              <div>
                <h3 className="font-bold text-xl text-slate-800">{trackedTicket.deviceModel}</h3>
                <p className="text-slate-500">ID: {trackedTicket.id}</p>
              </div>
              <div className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full font-bold text-sm">
                {trackedTicket.status}
              </div>
            </div>

            <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 before:to-transparent">
               <TimelineItem 
                 status="Solicitação Recebida" 
                 date={trackedTicket.createdAt} 
                 active={true}
                 icon={FileText}
                 description="Sua ordem de serviço foi criada e aguarda análise inicial."
               />
               <TimelineItem 
                 status="Em Diagnóstico" 
                 active={[RepairStatus.DIAGNOSING, RepairStatus.WAITING_PARTS, RepairStatus.IN_PROGRESS, RepairStatus.COMPLETED, RepairStatus.DELIVERED].includes(trackedTicket.status)}
                 icon={Activity}
                 description="Nossa IA e técnicos estão analisando o problema."
               />
               <TimelineItem 
                 status="Em Reparo" 
                 active={[RepairStatus.IN_PROGRESS, RepairStatus.COMPLETED, RepairStatus.DELIVERED].includes(trackedTicket.status)}
                 icon={Smartphone}
                 description="O conserto foi aprovado e está sendo realizado."
               />
               <TimelineItem 
                 status="Pronto para Retirada" 
                 active={[RepairStatus.COMPLETED, RepairStatus.DELIVERED].includes(trackedTicket.status)}
                 icon={Check}
                 description="Seu dispositivo está pronto! Venha buscá-lo."
               />
            </div>
          </div>
        ) : trackingId && (
          <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
             <AlertTriangle className="mx-auto h-12 w-12 text-slate-300 mb-3" />
             <p className="text-slate-500">Nenhum serviço encontrado com este código.</p>
          </div>
        )}
      </div>
    </div>
  );
}

const TimelineItem = ({ status, date, active, icon: Icon, description }: any) => (
  <div className={`relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group ${active ? 'opacity-100' : 'opacity-50 grayscale'}`}>
    <div className="flex items-center justify-center w-10 h-10 rounded-full border border-white bg-slate-300 group-hover:bg-blue-500 transition shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
      <Icon size={18} className="text-white" />
    </div>
    
    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-1">
        <span className="font-bold text-slate-800">{status}</span>
        {date && <span className="text-xs text-slate-400">{new Date(date).toLocaleDateString()}</span>}
      </div>
      <p className="text-sm text-slate-600">{description}</p>
    </div>
  </div>
);
