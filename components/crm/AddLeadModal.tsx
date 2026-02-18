
import React, { useState, useEffect, useCallback } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { ClientType, ServiceOfInterest, Lead, LeadFormData, TeamMember } from '../../types';
import { addLead, updateLead, fetchAddressByCEP } from '../../services/apiClient';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  leadToEdit: Lead | null;
  teamMembers: TeamMember[];
}

const AddLeadModal: React.FC<AddLeadModalProps> = ({ isOpen, onClose, onSuccess, leadToEdit, teamMembers }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [cep, setCep] = useState('');
  const [address, setAddress] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [responsibleId, setResponsibleId] = useState('');
  const [estimatedValue, setEstimatedValue] = useState<number | ''>('');
  const [clientType, setClientType] = useState<ClientType>(ClientType.CONSTRUTORA);
  const [servicesOfInterest, setServicesOfInterest] = useState<ServiceOfInterest[]>([]);
  const [otherService, setOtherService] = useState('');
  const [observations, setObservations] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCepLoading, setIsCepLoading] = useState(false);
  const [error, setError] = useState('');

  const isEditing = !!leadToEdit;
  
  const resetForm = useCallback(() => {
    setName('');
    setEmail('');
    setPhone('');
    setCep('');
    setAddress('');
    setNeighborhood('');
    setCity('');
    setResponsibleId(teamMembers.length > 0 ? teamMembers[0].id : '');
    setClientType(ClientType.CONSTRUTORA);
    setServicesOfInterest([]);
    setOtherService('');
    setObservations('');
    setEstimatedValue('');
    setError('');
  }, [teamMembers]);

  useEffect(() => {
    if (isOpen) {
        if (isEditing) {
            setName(leadToEdit.name);
            setEmail(leadToEdit.email);
            setPhone(leadToEdit.phone);
            setCep(leadToEdit.cep);
            setAddress(leadToEdit.address);
            setNeighborhood(leadToEdit.neighborhood);
            setCity(leadToEdit.city);
            setResponsibleId(leadToEdit.responsibleId);
            setClientType(leadToEdit.clientType);
            setServicesOfInterest(leadToEdit.servicesOfInterest);
            setOtherService(leadToEdit.otherService || '');
            setObservations(leadToEdit.observations || '');
            setEstimatedValue(leadToEdit.estimatedValue || '');
        } else {
            resetForm();
        }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, leadToEdit, isEditing]);

  useEffect(() => {
    const handleCepSearch = async () => {
        const cleanedCep = cep.replace(/\D/g, '');
        if (cleanedCep.length !== 8) {
            return;
        }
        setIsCepLoading(true);
        setError('');
        try {
            const data = await fetchAddressByCEP(cleanedCep);
            setAddress(data.logradouro);
            setNeighborhood(data.bairro);
            setCity(data.localidade);
        } catch (err) {
            setError('CEP não encontrado ou inválido.');
        } finally {
            setIsCepLoading(false);
        }
    };
    handleCepSearch();
  }, [cep]);


  const handleServiceChange = (service: ServiceOfInterest) => {
    setServicesOfInterest(prev =>
        prev.includes(service)
            ? prev.filter(s => s !== service)
            : [...prev, service]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      setError('O nome é obrigatório.');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const leadData: LeadFormData = {
        name, email, phone, cep, address, neighborhood, city, responsibleId, clientType, servicesOfInterest, observations,
        estimatedValue: Number(estimatedValue) || 0,
        ...(servicesOfInterest.includes(ServiceOfInterest.OUTROS) && { otherService }),
      };

      if (isEditing) {
          await updateLead(leadToEdit.id, leadData);
      } else {
          await addLead(leadData);
      }
      onSuccess();
    } catch (err) {
      setError(`Falha ao ${isEditing ? 'atualizar' : 'adicionar'} lead. Tente novamente.`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const handleClose = () => {
      onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={isEditing ? "Editar Lead" : "Adicionar Novo Lead"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Nome Completo / Razão Social" id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        <Input label="Email" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input label="Telefone" id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1 relative">
                <Input label="CEP" id="cep" value={cep} onChange={(e) => setCep(e.target.value)} maxLength={9}/>
                {isCepLoading && <div className="absolute right-2 top-9"><Spinner size="sm" /></div>}
            </div>
            <Input label="Cidade" id="city" value={city} onChange={(e) => setCity(e.target.value)} className="md:col-span-2" />
        </div>
        <Input label="Endereço (Rua, Nº)" id="address" value={address} onChange={(e) => setAddress(e.target.value)} />
        <Input label="Bairro" id="neighborhood" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Responsável Comercial" id="responsibleId" value={responsibleId} onChange={(e) => setResponsibleId(e.target.value)}>
                {teamMembers.map(member => (
                    <option key={member.id} value={member.id}>{member.name}</option>
                ))}
            </Select>
            <Input 
                label="Valor Estimado (R$)" 
                id="estimatedValue" 
                type="number" 
                step="0.01"
                value={estimatedValue} 
                onChange={(e) => setEstimatedValue(e.target.value)} 
                placeholder="Ex: 5000.00" 
            />
        </div>

        <Select label="Tipo de Cliente" id="clientType" value={clientType} onChange={(e) => setClientType(e.target.value as ClientType)}>
          {Object.values(ClientType).map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </Select>

        <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Serviços de Interesse</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-2 rounded-md border border-gray-300 dark:border-gray-600">
                {Object.values(ServiceOfInterest).map(service => (
                    <div key={service} className="flex items-center">
                        <input
                            id={`service-${service.replace(/\s/g, '-')}`}
                            type="checkbox"
                            value={service}
                            checked={servicesOfInterest.includes(service)}
                            onChange={() => handleServiceChange(service)}
                            className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <label htmlFor={`service-${service.replace(/\s/g, '-')}`} className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                            {service}
                        </label>
                    </div>
                ))}
            </div>
        </div>

        {servicesOfInterest.includes(ServiceOfInterest.OUTROS) && (
          <Input label="Qual outro serviço?" id="otherService" value={otherService} onChange={(e) => setOtherService(e.target.value)} placeholder="Especifique o serviço" />
        )}
        
        <div>
            <label htmlFor="observations" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observações</label>
            <textarea
                id="observations"
                value={observations}
                onChange={(e) => setObservations(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Contato principal, melhor horário para ligar, etc."
            />
        </div>


        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex justify-end gap-4 pt-4">
          <Button type="button" variant="secondary" onClick={handleClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <Spinner size="sm" /> : (isEditing ? 'Salvar Alterações' : 'Salvar Lead')}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddLeadModal;