
import React from 'react';
import { useRepairs } from '../App';
import { RepairStatus } from '../types';
import { Link } from 'react-router-dom';
import { Search, Filter, Smartphone, Clock, CheckCircle, AlertCircle } from 'lucide-react';

const StatusBadge = ({ status }: { status: RepairStatus }) => {
  const colors = {
    [RepairStatus.QUOTE_REQUESTED]: 'bg-indigo-100 text-indigo-800 border border-indigo-200',
    [RepairStatus.NEW]: 'bg-blue-100 text-blue-800',
    [RepairStatus.DIAGNOSING]: 'bg-purple-100 text-purple-800',
    [RepairStatus.WAITING_PARTS]: 'bg-orange-100 text-orange-800',
    [RepairStatus.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800',
    [RepairStatus.COMPLETED]: 'bg-green-100 text-green-800',
    [RepairStatus.DELIVERED]: 'bg-slate-100 text-slate-800',
  };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${colors[status]}`}>
      {status}
    </span>
  );
};

const Dashboard: React.FC = () => {
  const { tickets, deleteTicket } = useRepairs();
  const [filter, setFilter] = React.useState('');

  const filteredTickets = tickets
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .filter(t => 
      t.customerName.toLowerCase().includes(filter.toLowerCase()) ||
      t.deviceModel.toLowerCase().includes(filter.toLowerCase()) ||
      t.id.toLowerCase().includes(filter.toLowerCase())
    );

  const stats = {
    total: tickets.length,
    active: tickets.filter(t => t.status !== RepairStatus.COMPLETED && t.status !== RepairStatus.DELIVERED).length,
    completed: tickets.filter(t => t.status === RepairStatus.COMPLETED).length
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 mt-1">Gerencie suas ordens de serviço e diagnósticos.</p>
        </div>
        
        <div className="flex gap-4">
            <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 flex items-center space-x-3">
               <div className="p-2 bg-blue-50 rounded-full text-blue-600"><Clock size={20} /></div>
               <div>
                 <p className="text-xs text-slate-500 font-bold uppercase">Ativos</p>
                 <p className="text-xl font-bold text-slate-800 leading-none">{stats.active}</p>
               </div>
            </div>
            <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-200 flex items-center space-x-3">
               <div className="p-2 bg-green-50 rounded-full text-green-600"><CheckCircle size={20} /></div>
               <div>
                 <p className="text-xs text-slate-500 font-bold uppercase">Concluídos</p>
                 <p className="text-xl font-bold text-slate-800 leading-none">{stats.completed}</p>
               </div>
            </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Buscar por cliente, modelo ou ID..." 
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <button className="flex items-center space-x-2 text-slate-600 px-3 py-2 hover:bg-slate-200 rounded-lg transition-colors text-sm font-medium">
            <Filter size={18} />
            <span className="hidden sm:inline">Filtros</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-semibold uppercase text-xs border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Aparelho</th>
                <th className="px-6 py-4">Problema</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Smartphone size={48} className="text-slate-200" />
                      <p>Nenhum reparo encontrado.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => (
                  <tr key={ticket.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{ticket.customerName}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <Smartphone size={16} className="text-slate-400" />
                        <span>{ticket.deviceModel}</span>
                      </div>
                      <span className="text-xs text-slate-400">{ticket.os}</span>
                    </td>
                    <td className="px-6 py-4 truncate max-w-xs">{ticket.issueDescription}</td>
                    <td className="px-6 py-4"><StatusBadge status={ticket.status} /></td>
                    <td className="px-6 py-4">{new Date(ticket.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Link 
                          to={`/repair/${ticket.id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium text-sm hover:underline"
                        >
                          Detalhes
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
