import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useRepairs } from '../App';
import { RepairStatus, ChatMessage, DeviceOS } from '../types';
import { 
  ArrowLeft, Send, Mic, Image as ImageIcon, Cpu, FileText, 
  Trash2, Save, Check, PlayCircle, AlertTriangle 
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { analyzeDeviceImage, getRepairDiagnosis, generateRepairGuide } from '../services/geminiService';

const RepairDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tickets, updateTicket, deleteTicket } = useRepairs();
  const ticket = tickets.find(t => t.id === id);
  
  // State
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [activeTab, setActiveTab] = useState<'diagnosis' | 'guide'>('diagnosis');
  const [repairGuide, setRepairGuide] = useState<string>('');
  const [isGeneratingGuide, setIsGeneratingGuide] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [ticket?.chatHistory]);

  if (!ticket) {
    return <div className="p-8 text-center">Reparo não encontrado. <button onClick={() => navigate('/')} className="text-blue-600 underline">Voltar</button></div>;
  }

  // Handlers
  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    const userMsg: ChatMessage = {
      role: 'user',
      text: newMessage,
      timestamp: Date.now()
    };

    const updatedHistory = [...ticket.chatHistory, userMsg];
    updateTicket(ticket.id, { chatHistory: updatedHistory });
    setNewMessage('');
    setIsTyping(true);

    // Call Gemini
    const deviceContext = `Modelo: ${ticket.deviceModel}, OS: ${ticket.os}, Problema Inicial: ${ticket.issueDescription}`;
    const responseText = await getRepairDiagnosis(updatedHistory, userMsg.text, deviceContext);

    const botMsg: ChatMessage = {
      role: 'model',
      text: responseText,
      timestamp: Date.now()
    };

    updateTicket(ticket.id, { chatHistory: [...updatedHistory, botMsg] });
    setIsTyping(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      const mimeType = file.type;
      
      setSelectedImage(base64String);
      setIsAnalyzingImage(true);

      const analysis = await analyzeDeviceImage(base64Data, mimeType);
      
      const botMsg: ChatMessage = {
        role: 'model',
        text: `**Análise da Imagem:**\n\n${analysis}`,
        timestamp: Date.now()
      };

      updateTicket(ticket.id, { chatHistory: [...ticket.chatHistory, botMsg] });
      setIsAnalyzingImage(false);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateGuide = async () => {
    if (repairGuide) return; // Don't regenerate if exists
    setIsGeneratingGuide(true);
    const guide = await generateRepairGuide(ticket.deviceModel, ticket.issueDescription);
    setRepairGuide(guide);
    setIsGeneratingGuide(false);
  };

  const handleDelete = () => {
    if(confirm('Tem certeza que deseja excluir esta ordem de serviço?')) {
        deleteTicket(ticket.id);
        navigate('/');
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-100px)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-500">
            <ArrowLeft size={24} />
          </button>
          <div>
            <div className="flex items-center space-x-3">
               <h1 className="text-2xl font-bold text-slate-800">{ticket.deviceModel}</h1>
               <span className={`text-xs px-2 py-1 rounded-full bg-slate-200 text-slate-600`}>{ticket.os}</span>
            </div>
            <p className="text-slate-500 text-sm">{ticket.customerName} • Aberto em {new Date(ticket.createdAt).toLocaleDateString()}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <select 
            value={ticket.status} 
            onChange={(e) => updateTicket(ticket.id, { status: e.target.value as RepairStatus })}
            className="border-slate-300 rounded-lg text-sm p-2 focus:ring-blue-500 border"
          >
            {Object.values(RepairStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <button onClick={handleDelete} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition">
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 h-full min-h-0">
        
        {/* Left Panel: Details & Context */}
        <div className="lg:w-1/3 flex flex-col gap-6 overflow-y-auto pr-2">
            {/* Initial Issue Card */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-semibold text-slate-700 mb-2 flex items-center">
                    <AlertTriangle size={18} className="mr-2 text-orange-500" /> 
                    Problema Relatado
                </h3>
                <p className="text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                    {ticket.issueDescription}
                </p>
            </div>

            {/* Quick Actions / Guide */}
             <div className="bg-white flex-1 rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
                <div className="flex border-b border-slate-200">
                    <button 
                        onClick={() => setActiveTab('diagnosis')}
                        className={`flex-1 py-3 text-sm font-medium ${activeTab === 'diagnosis' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        Ferramentas AI
                    </button>
                    <button 
                        onClick={() => { setActiveTab('guide'); handleGenerateGuide(); }}
                        className={`flex-1 py-3 text-sm font-medium ${activeTab === 'guide' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                        Guia de Reparo
                    </button>
                </div>
                
                <div className="p-4 flex-1 overflow-y-auto">
                    {activeTab === 'diagnosis' ? (
                        <div className="space-y-4">
                            <div className="p-4 bg-slate-50 rounded-lg border border-dashed border-slate-300 text-center">
                                <label className="cursor-pointer block">
                                    <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                                    <ImageIcon className="mx-auto h-10 w-10 text-slate-400 mb-2" />
                                    <span className="text-sm font-medium text-blue-600 hover:text-blue-500">Enviar foto do aparelho</span>
                                    <p className="text-xs text-slate-400 mt-1">Para identificar modelo ou analisar danos</p>
                                </label>
                                {isAnalyzingImage && <p className="text-xs text-blue-600 mt-2 animate-pulse">Analisando imagem com Gemini Vision...</p>}
                            </div>
                            
                            {selectedImage && (
                                <div className="rounded-lg overflow-hidden border border-slate-200 relative">
                                    <img src={selectedImage} alt="Device analysis" className="w-full h-48 object-cover" />
                                    <button onClick={() => setSelectedImage(null)} className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full"><X size={14}/></button>
                                </div>
                            )}

                            <div className="bg-blue-50 p-4 rounded-lg">
                                <h4 className="text-sm font-bold text-blue-800 mb-2">Dica do Especialista</h4>
                                <p className="text-sm text-blue-700">Utilize o chat à direita para descrever sintomas complexos. A IA pode sugerir testes de multímetro ou softwares específicos de diagnóstico.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="prose prose-sm prose-slate max-w-none">
                            {isGeneratingGuide ? (
                                <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                                    <Cpu className="animate-spin mb-3" />
                                    <span>Gerando guia personalizado com IA...</span>
                                </div>
                            ) : repairGuide ? (
                                <ReactMarkdown>{repairGuide}</ReactMarkdown>
                            ) : (
                                <p className="text-slate-500 text-center">Clique na aba para gerar um guia.</p>
                            )}
                        </div>
                    )}
                </div>
             </div>
        </div>

        {/* Right Panel: Chat Interface */}
        <div className="lg:w-2/3 flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center space-x-2 text-blue-800">
                    <Cpu size={18} />
                    <span className="font-semibold text-sm">TechFix Assistant (Gemini 2.5)</span>
                </div>
                {ticket.chatHistory.length > 0 && (
                    <button 
                        onClick={() => updateTicket(ticket.id, { chatHistory: [] })}
                        className="text-xs text-slate-400 hover:text-red-500"
                    >
                        Limpar Chat
                    </button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
                {ticket.chatHistory.length === 0 && (
                    <div className="text-center py-12 text-slate-400">
                        <p>Inicie a conversa para diagnosticar o {ticket.deviceModel}.</p>
                        <p className="text-sm mt-2">Ex: "A tela está piscando verde", "Não carrega acima de 80%"</p>
                    </div>
                )}
                
                {ticket.chatHistory.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`
                            max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm
                            ${msg.role === 'user' 
                                ? 'bg-blue-600 text-white rounded-br-none' 
                                : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none prose prose-sm'
                            }
                        `}>
                            {msg.role === 'model' ? (
                                <ReactMarkdown>{msg.text}</ReactMarkdown>
                            ) : (
                                msg.text
                            )}
                        </div>
                    </div>
                ))}
                
                {isTyping && (
                    <div className="flex justify-start">
                        <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-none px-4 py-3 shadow-sm">
                            <div className="flex space-x-1">
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-slate-200">
                <div className="flex items-center space-x-2">
                    <input 
                        type="text" 
                        className="flex-1 border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        placeholder="Descreva o problema ou faça uma pergunta..."
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                        disabled={isTyping}
                    />
                    <button 
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim() || isTyping}
                        className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default RepairDetails;
// Helper icon for Close (X) that I missed importing in the specific file context
function X({ size = 24, className = "" }: { size?: number, className?: string }) {
    return (
        <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width={size} 
            height={size} 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            className={className}
        >
            <path d="M18 6 6 18" /><path d="m6 6 12 12" />
        </svg>
    )
}
