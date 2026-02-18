
import React, { useState } from 'react';
import { Lead, LeadStatus, TeamMember } from '../../types';
import KanbanCard from './KanbanCard';

interface KanbanColumnProps {
  status: LeadStatus;
  leads: Lead[];
  teamMembers: TeamMember[];
  onDrop: (leadId: string, newStatus: LeadStatus) => void;
  onEdit: (lead: Lead) => void;
  onDelete: (leadId: string) => void;
  onViewDetails: (lead: Lead) => void;
  onOpenInteractions: (lead: Lead) => void;
}

const columnColors: { [key in LeadStatus]: string } = {
    [LeadStatus.NOVO]: 'border-t-blue-500',
    [LeadStatus.CONTATO_FEITO]: 'border-t-cyan-500',
    [LeadStatus.DIAGNOSTICO]: 'border-t-yellow-500',
    [LeadStatus.PROPOSTA_ENVIADA]: 'border-t-purple-500',
    [LeadStatus.NEGOCIACAO]: 'border-t-orange-500',
    [LeadStatus.FECHADO]: 'border-t-green-500',
    [LeadStatus.PERDIDO]: 'border-t-red-500',
};

const KanbanColumn: React.FC<KanbanColumnProps> = ({ status, leads, teamMembers, onDrop, onEdit, onDelete, onViewDetails, onOpenInteractions }) => {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOver(true);
  };

  const handleDragLeave = () => {
    setIsOver(false);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsOver(false);
    const leadId = e.dataTransfer.getData('leadId');
    onDrop(leadId, status);
  };

  const totalValue = leads.reduce((sum, lead) => sum + (lead.estimatedValue || 0), 0);
  const formattedTotalValue = totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });


  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`w-80 h-full flex-shrink-0 bg-gray-100 dark:bg-gray-900 rounded-lg shadow-sm transition-colors duration-300 ${isOver ? 'bg-primary-light-bg' : ''}`}
    >
      <div className={`p-4 border-t-4 ${columnColors[status]} rounded-t-lg`}>
        <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                {status}
                <span className="text-sm font-normal bg-gray-200 dark:bg-gray-700 rounded-full px-2 py-0.5">
                    {leads.length}
                </span>
            </h3>
        </div>
        <p className="font-bold text-lg text-gray-800 dark:text-gray-200">{formattedTotalValue}</p>
      </div>
      <div className="p-2 space-y-2 overflow-y-auto h-[calc(100%-6.5rem)]">
        {leads.map(lead => (
          <KanbanCard 
            key={lead.id} 
            lead={lead} 
            teamMembers={teamMembers}
            onEdit={() => onEdit(lead)} 
            onDelete={() => onDelete(lead.id)} 
            onViewDetails={() => onViewDetails(lead)}
            onOpenInteractions={() => onOpenInteractions(lead)}
            />
        ))}
      </div>
    </div>
  );
};

export default KanbanColumn;