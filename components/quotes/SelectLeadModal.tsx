
import React, { useState, useEffect, useMemo } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { Lead, LeadStatus } from '../../types';
import { getLeads } from '../../services/apiClient';
import Icon from '../ui/Icon';

interface SelectLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLead: (lead: Lead) => void;
}

const SelectLeadModal: React.FC<SelectLeadModalProps> = ({ isOpen, onClose, onSelectLead }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      const fetchLeads = async () => {
        setLoading(true);
        try {
          const leadsData = await getLeads();
          // Filter out leads that are already won or lost
          const activeLeads = leadsData.filter(lead => 
            lead.status !== LeadStatus.FECHADO && lead.status !== LeadStatus.PERDIDO
          );
          setLeads(activeLeads);
        } catch (error) {
          console.error("Failed to fetch leads for modal:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchLeads();
    }
  }, [isOpen]);

  const filteredLeads = useMemo(() => {
    return leads.filter(lead =>
      lead.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [leads, searchTerm]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Selecionar Lead para Orçamento">
      <div className="space-y-4">
        <Input
          label=""
          id="search-lead"
          placeholder="Buscar por nome do lead..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="max-h-96 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-md">
          {loading ? (
            <div className="flex justify-center items-center p-8">
              <Spinner />
            </div>
          ) : filteredLeads.length > 0 ? (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredLeads.map(lead => (
                <li
                  key={lead.id}
                  onClick={() => onSelectLead(lead)}
                  className="p-4 flex justify-between items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50"
                >
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">{lead.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{lead.status}</p>
                  </div>
                  <Icon name="chevrons-right" className="w-5 h-5 text-gray-400" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-center p-8 text-gray-500 dark:text-gray-400">
              Nenhum lead ativo encontrado.
            </p>
          )}
        </div>
        <div className="flex justify-end pt-4">
            <Button variant="secondary" onClick={onClose}>
                Cancelar
            </Button>
        </div>
      </div>
    </Modal>
  );
};

export default SelectLeadModal;