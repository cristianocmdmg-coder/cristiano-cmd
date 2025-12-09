
import React, { useState, createContext, useContext, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { RepairTicket, RepairStatus, DeviceOS } from './types';
import { LayoutDashboard, Plus, Wrench, Smartphone, Menu, X, CheckCircle, Users } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import RepairDetails from './pages/RepairDetails';
import ClientPortal from './pages/ClientPortal';

// --- Context for State Management ---
interface RepairContextType {
  tickets: RepairTicket[];
  addTicket: (ticket: RepairTicket) => void;
  updateTicket: (id: string, updates: Partial<RepairTicket>) => void;
  deleteTicket: (id: string) => void;
}

const RepairContext = createContext<RepairContextType | undefined>(undefined);

export const useRepairs = () => {
  const context = useContext(RepairContext);
  if (!context) throw new Error("useRepairs must be used within a RepairProvider");
  return context;
};

const RepairProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tickets, setTickets] = useState<RepairTicket[]>(() => {
    const saved = localStorage.getItem('techfix_tickets');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('techfix_tickets', JSON.stringify(tickets));
  }, [tickets]);

  // Real-time synchronization across tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'techfix_tickets' && e.newValue) {
        setTickets(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const addTicket = (ticket: RepairTicket) => {
    setTickets(prev => [ticket, ...prev]);
  };

  const updateTicket = (id: string, updates: Partial<RepairTicket>) => {
    setTickets(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTicket = (id: string) => {
    setTickets(prev => prev.filter(t => t.id !== id));
  };

  return (
    <RepairContext.Provider value={{ tickets, addTicket, updateTicket, deleteTicket }}>
      {children}
    </RepairContext.Provider>
  );
};

// --- Layout Components ---

const SidebarLink = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => {
  const location = useLocation();
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to));
  
  return (
    <Link 
      to={to} 
      className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
        isActive 
          ? 'bg-blue-600 text-white shadow-md' 
          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      }`}
    >
      <Icon size={20} />
      <span className="font-medium">{label}</span>
    </Link>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900">
      {/* Mobile Header */}
      <div className="md:hidden bg-slate-900 text-white p-4 flex justify-between items-center shadow-md z-50 relative">
        <div className="flex items-center space-x-2">
          <Wrench className="text-blue-400" />
          <h1 className="font-bold text-xl tracking-tight">TechFix AI</h1>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out shadow-xl
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 border-b border-slate-800 flex items-center space-x-2">
          <Wrench className="text-blue-500 h-8 w-8" />
          <span className="text-2xl font-bold tracking-tighter">TechFix AI</span>
        </div>
        
        <nav className="p-4 space-y-2 mt-4">
          <SidebarLink to="/" icon={LayoutDashboard} label="Dashboard" />
          <SidebarLink to="/new" icon={Plus} label="Novo Reparo" />
          <div className="pt-4 pb-2">
             <div className="h-px bg-slate-800 mb-2"></div>
             <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Externo</p>
             <SidebarLink to="/client" icon={Users} label="Área do Cliente" />
          </div>
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t border-slate-800">
          <div className="bg-slate-800 rounded-lg p-4">
            <p className="text-xs text-slate-400 uppercase font-semibold mb-2">Status do Sistema</p>
            <div className="flex items-center space-x-2 text-green-400 text-sm">
              <CheckCircle size={14} />
              <span>Gemini AI Online</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen relative">
        {/* Overlay for mobile */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
        <div className="p-4 md:p-8 max-w-7xl mx-auto pb-20">
          {children}
        </div>
      </main>
    </div>
  );
};

// --- Page: New Ticket ---
const NewTicketPage = () => {
  const { addTicket } = useRepairs();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    customerName: '',
    deviceModel: '',
    os: DeviceOS.ANDROID,
    issueDescription: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTicket: RepairTicket = {
      id: crypto.randomUUID(),
      ...formData,
      status: RepairStatus.NEW,
      createdAt: new Date().toISOString(),
      notes: '',
      chatHistory: []
    };
    addTicket(newTicket);
    navigate(`/repair/${newTicket.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-slate-800">Abrir Nova Ordem de Serviço</h2>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Nome do Cliente</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              placeholder="Ex: João da Silva"
              value={formData.customerName}
              onChange={e => setFormData({...formData, customerName: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Modelo do Aparelho</label>
              <input 
                required
                type="text" 
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="Ex: Samsung S22, iPhone 13"
                value={formData.deviceModel}
                onChange={e => setFormData({...formData, deviceModel: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Sistema Operacional</label>
              <select 
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                value={formData.os}
                onChange={e => setFormData({...formData, os: e.target.value as DeviceOS})}
              >
                <option value={DeviceOS.ANDROID}>Android</option>
                <option value={DeviceOS.IOS}>iOS (iPhone/iPad)</option>
                <option value={DeviceOS.UNKNOWN}>Não sei identificar</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Descrição do Problema</label>
            <textarea 
              required
              rows={4}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
              placeholder="Descreva o problema relatado pelo cliente (ex: tela trincada, não carrega...)"
              value={formData.issueDescription}
              onChange={e => setFormData({...formData, issueDescription: e.target.value})}
            />
          </div>

          <div className="flex justify-end pt-4">
            <button 
              type="submit"
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl flex items-center space-x-2"
            >
              <Plus size={20} />
              <span>Criar Ordem de Serviço</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- App Root ---

const App: React.FC = () => {
  return (
    <Router>
      <RepairProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/new" element={<NewTicketPage />} />
            <Route path="/repair/:id" element={<RepairDetails />} />
            <Route path="/client" element={<ClientPortal />} />
          </Routes>
        </Layout>
      </RepairProvider>
    </Router>
  );
};

export default App;
