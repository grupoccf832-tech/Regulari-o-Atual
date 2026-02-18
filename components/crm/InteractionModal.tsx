
import React, { useState, useRef, useEffect } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import Icon from '../ui/Icon';
import { Lead, TeamMember, Interaction, InteractionType } from '../../types';

interface InteractionModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  teamMembers: TeamMember[];
  onAddInteraction: (leadId: string, text: string, type: InteractionType) => Promise<void>;
}

const interactionTypeIcons: Record<InteractionType, 'phone' | 'whatsapp' | 'mail' | 'clients' | 'message-square'> = {
    [InteractionType.PHONE]: 'phone',
    [InteractionType.WHATSAPP]: 'whatsapp',
    [InteractionType.EMAIL]: 'mail',
    [InteractionType.MEETING]: 'clients',
    [InteractionType.OTHER]: 'message-square',
};

const InteractionItem: React.FC<{ interaction: Interaction, author?: TeamMember }> = ({ interaction, author }) => (
    <div className="flex items-start gap-4 py-4">
        <div className="flex flex-col items-center gap-1 flex-shrink-0 w-12">
            <img src={author?.avatarUrl} alt={author?.name} className="w-8 h-8 rounded-full object-cover" />
            <Icon name={interactionTypeIcons[interaction.type]} className="w-4 h-4 text-gray-500" title={interaction.type} />
        </div>
        <div className="flex-1">
            <div className="flex items-center justify-between text-sm">
                <p className="font-semibold text-gray-800 dark:text-gray-200">{author?.name}</p>
                <p className="text-gray-500 dark:text-gray-400">{new Date(interaction.date).toLocaleString('pt-BR')}</p>
            </div>
            <p className="mt-1 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{interaction.text}</p>
        </div>
    </div>
);

const InteractionTypeSelector: React.FC<{ selected: InteractionType, onSelect: (type: InteractionType) => void }> = ({ selected, onSelect }) => (
    <div className="flex flex-wrap gap-2 mb-3">
        {Object.values(InteractionType).map(type => (
            <button
                key={type}
                type="button"
                onClick={() => onSelect(type)}
                className={`flex items-center gap-2 px-3 py-1.5 text-sm font-medium rounded-full transition-colors ${
                    selected === type 
                        ? 'bg-primary text-primary-text'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                }`}
            >
                <Icon name={interactionTypeIcons[type]} className="w-4 h-4" />
                {type}
            </button>
        ))}
    </div>
);


const InteractionModal: React.FC<InteractionModalProps> = ({ isOpen, onClose, lead, teamMembers, onAddInteraction }) => {
  const [newInteraction, setNewInteraction] = useState('');
  const [interactionType, setInteractionType] = useState<InteractionType>(InteractionType.PHONE);
  const [isSaving, setIsSaving] = useState(false);
  const interactionsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
        setNewInteraction('');
        setInteractionType(InteractionType.PHONE);
        setIsSaving(false);
    }
  }, [isOpen]);

  useEffect(() => {
    // Scroll to bottom when new interactions are added
    interactionsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lead?.interactions]);


  if (!isOpen || !lead) return null;

  const handleSave = async () => {
    if (newInteraction.trim() === '') return;
    setIsSaving(true);
    try {
      await onAddInteraction(lead.id, newInteraction, interactionType);
      setNewInteraction('');
      setInteractionType(InteractionType.PHONE);
    } catch (error) {
      console.error('Failed to save interaction:', error);
      // You could show an error message to the user here
    } finally {
      setIsSaving(false);
    }
  };
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Histórico de Interações: ${lead.name}`}>
      <div className="flex flex-col h-[60vh]">
        <div className="flex-1 overflow-y-auto pr-4 -mr-4 divide-y divide-gray-200 dark:divide-gray-700">
          {lead.interactions.length > 0 ? (
            lead.interactions.slice().reverse().map(interaction => (
              <InteractionItem 
                key={interaction.id} 
                interaction={interaction} 
                author={teamMembers.find(m => m.id === interaction.authorId)}
              />
            ))
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
              <p>Nenhuma interação registrada ainda.</p>
            </div>
          )}
          <div ref={interactionsEndRef} />
        </div>

        <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
          <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-2">Adicionar Nova Interação</h4>
          <InteractionTypeSelector selected={interactionType} onSelect={setInteractionType} />
          <textarea
            value={newInteraction}
            onChange={(e) => setNewInteraction(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            placeholder={`Descreva a interação por ${interactionType.toLowerCase()}...`}
            disabled={isSaving}
          />
          <div className="flex justify-end gap-4 mt-4">
            <Button type="button" variant="secondary" onClick={onClose} disabled={isSaving}>
              Fechar
            </Button>
            <Button type="button" onClick={handleSave} disabled={isSaving || !newInteraction.trim()}>
              {isSaving ? <Spinner size="sm" /> : 'Salvar Interação'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default InteractionModal;