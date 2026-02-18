
import React from 'react';
import Modal from '../ui/Modal';
import { Lead, TeamMember, Interaction, LeadStatus } from '../../types';
import Icon from '../ui/Icon';
import Button from '../ui/Button';

interface LeadDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  teamMembers: TeamMember[];
  onCreateQuote: (lead: Lead) => void;
}

const DetailRow: React.FC<{ icon: 'mail' | 'phone' | 'map-pin' | 'briefcase' | 'target' | 'user' | 'clock' | 'pipeline' | 'file-text' | 'dollar-sign', label: string, value?: React.ReactNode | null }> = ({ icon, label, value }) => {
    if (!value && typeof value !== 'number') return null;
    return (
        <div className="flex items-start gap-3">
            <Icon name={icon} className="w-5 h-5 mt-1 text-primary flex-shrink-0" />
            <div>
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">{label}</p>
                <div className="text-base text-gray-800 dark:text-gray-200">{value}</div>
            </div>
        </div>
    );
}

const InteractionItem: React.FC<{ interaction: Interaction, author?: TeamMember }> = ({ interaction, author }) => (
    <div className="flex items-start gap-3 py-3">
        <img src={author?.avatarUrl} alt={author?.name} className="w-8 h-8 rounded-full object-cover flex-shrink-0 mt-1" />
        <div className="flex-1">
            <div className="flex items-center justify-between text-sm">
                <p className="font-semibold text-gray-800 dark:text-gray-200">{author?.name}</p>
                <p className="text-gray-500 dark:text-gray-400">{new Date(interaction.date).toLocaleString('pt-BR')}</p>
            </div>
            <p className="mt-1 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{interaction.text}</p>
        </div>
    </div>
);


const LeadDetailModal: React.FC<LeadDetailModalProps> = ({ isOpen, onClose, lead, teamMembers, onCreateQuote }) => {
  if (!isOpen || !lead) return null;

  const responsibleUser = teamMembers.find(member => member.id === lead.responsibleId);

  const renderServicesForDetail = (lead: Lead) => {
    if (!lead.servicesOfInterest || lead.servicesOfInterest.length === 0) {
        return <p className="text-sm">Nenhum serviço de interesse especificado.</p>;
    }
    return (
        <div className="flex flex-wrap gap-2">
            {lead.servicesOfInterest.map(service => (
                <span key={service} className="px-2.5 py-1 text-sm font-medium bg-primary-light-bg text-primary rounded-full">
                    {service === 'Outros' && lead.otherService ? lead.otherService : service}
                </span>
            ))}
        </div>
    )
  }

  const formatFullAddress = (lead: Lead) => {
      return `${lead.address}\n${lead.neighborhood} - ${lead.city}\nCEP: ${lead.cep}`;
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Detalhes do Lead: ${lead.name}`}>
      <div className="space-y-6">
        
        {/* Contact Info */}
        <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white border-b pb-2">Informações de Contato</h4>
            <DetailRow icon="mail" label="Email" value={lead.email} />
            <DetailRow icon="phone" label="Telefone" value={lead.phone} />
            <DetailRow icon="map-pin" label="Endereço" value={<p className="whitespace-pre-wrap">{formatFullAddress(lead)}</p>} />
        </div>

        {/* Commercial Info */}
        <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white border-b pb-2">Detalhes Comerciais</h4>
            <DetailRow icon="dollar-sign" label="Valor Estimado" value={lead.estimatedValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} />
            <DetailRow icon="briefcase" label="Tipo de Cliente" value={lead.clientType} />
            <DetailRow icon="target" label="Serviços de Interesse" value={renderServicesForDetail(lead)} />
            <DetailRow icon="user" label="Responsável Comercial" value={responsibleUser?.name} />
            {lead.observations && <DetailRow icon="file-text" label="Observações" value={<p className="whitespace-pre-wrap">{lead.observations}</p>} />}
        </div>

        {/* History Info */}
        <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white border-b pb-2">Histórico</h4>
            <DetailRow icon="clock" label="Cliente Desde" value={new Date(lead.since).toLocaleDateString('pt-BR')} />
            <DetailRow icon="pipeline" label="Status no Funil" value={lead.status} />
        </div>

        {/* Interactions */}
        {lead.interactions && lead.interactions.length > 0 && (
            <div className="space-y-4">
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white border-b pb-2">Últimas Interações</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-2 divide-y divide-gray-200 dark:divide-gray-700">
                    {lead.interactions.map(interaction => (
                         <InteractionItem key={interaction.id} interaction={interaction} author={teamMembers.find(m => m.id === interaction.authorId)} />
                    ))}
                </div>
            </div>
        )}

        <div className="flex justify-end gap-4 pt-4">
          <Button onClick={onClose} variant="secondary">Fechar</Button>
          {lead.status === LeadStatus.DIAGNOSTICO && (
              <Button onClick={() => onCreateQuote(lead)}>
                  <Icon name="file-text" className="w-5 h-5" />
                  Criar Orçamento
              </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default LeadDetailModal;