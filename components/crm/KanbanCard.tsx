
import React from 'react';
import { Lead, TeamMember, LeadStatus } from '../../types';
import Icon from '../ui/Icon';

interface KanbanCardProps {
  lead: Lead;
  teamMembers: TeamMember[];
  onEdit: () => void;
  onDelete: () => void;
  onViewDetails: () => void;
  onOpenInteractions: () => void;
}

const KanbanCard: React.FC<KanbanCardProps> = ({ lead, teamMembers, onEdit, onDelete, onViewDetails, onOpenInteractions }) => {
  const responsibleUser = teamMembers.find(member => member.id === lead.responsibleId);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('leadId', lead.id);
  };
  
  const handleActionClick = (e: React.MouseEvent, action: () => void) => {
    e.stopPropagation();
    action();
  }

  const renderServices = (lead: Lead) => {
    if (!lead.servicesOfInterest || lead.servicesOfInterest.length === 0) {
        return 'Nenhum serviço selecionado';
    }
    const services = lead.servicesOfInterest.map(s =>
        s === 'Outros' && lead.otherService ? lead.otherService : s
    );
    return services.join(', ');
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onClick={onViewDetails}
      className="group relative p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm cursor-pointer active:cursor-grabbing border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow flex flex-col"
    >
      <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button onClick={(e) => handleActionClick(e, onEdit)} className="p-1 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700" title="Editar Lead">
            <Icon name="edit" className="w-4 h-4" />
        </button>
        <button onClick={(e) => handleActionClick(e, onDelete)} className="p-1 rounded-full text-red-500 hover:bg-red-100 dark:hover:bg-red-900" title="Excluir Lead">
            <Icon name="trash" className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1">
        <p className="font-semibold text-gray-900 dark:text-white mb-2 pr-10 truncate" title={lead.name}>{lead.name}</p>
        
        <p className="font-bold text-lg text-primary mb-3">
            {lead.estimatedValue > 0 ? lead.estimatedValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : ''}
        </p>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-between items-end">
         <div className="text-xs text-gray-500 dark:text-gray-300 overflow-hidden pr-2">
            <span className="font-semibold block">Interesse:</span>
            <span className="truncate block" title={renderServices(lead)}>{renderServices(lead)}</span>
         </div>
         <div className="flex items-center gap-2 flex-shrink-0">
            <button onClick={(e) => handleActionClick(e, onOpenInteractions)} className="flex items-center gap-1 text-xs text-gray-500 hover:text-primary dark:text-gray-400 dark:hover:text-primary transition-colors" title="Ver interações">
                <Icon name="message-square" className="w-4 h-4" />
                <span>{lead.interactions?.length || 0}</span>
            </button>
            {responsibleUser && (
                <div className="relative group/avatar">
                    <img
                        src={responsibleUser.avatarUrl}
                        alt={responsibleUser.name}
                        className="w-7 h-7 rounded-full object-cover"
                    />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs font-medium rounded-md shadow-lg opacity-0 pointer-events-none group-hover/avatar:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                        {responsibleUser.name}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-inherit transform rotate-45"></div>
                    </div>
                </div>
            )}
         </div>
      </div>
    </div>
  );
};

export default KanbanCard;