
import React, { useState, useEffect, useMemo } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import { useSettings } from '../../hooks/useSettings';
import { FixedCostItem } from '../../types';

interface FixedCostsSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FixedCostsSettingsModal: React.FC<FixedCostsSettingsModalProps> = ({ isOpen, onClose }) => {
  const { 
    fixedCostItems, setFixedCostItems,
    monthlyWorkHours, setMonthlyWorkHours
  } = useSettings();

  const [localFixedCostItems, setLocalFixedCostItems] = useState<FixedCostItem[]>([]);
  const [localWorkHours, setLocalWorkHours] = useState(monthlyWorkHours);

  useEffect(() => {
    if (isOpen) {
      // Deep copy to prevent mutation of original state on cancel
      setLocalFixedCostItems(JSON.parse(JSON.stringify(fixedCostItems)));
      setLocalWorkHours(monthlyWorkHours);
    }
  }, [isOpen, fixedCostItems, monthlyWorkHours]);

  const handleFixedCostChange = (index: number, field: 'description' | 'value', value: string | number) => {
    const newItems = [...localFixedCostItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setLocalFixedCostItems(newItems);
  };

  const handleAddFixedCost = () => {
    setLocalFixedCostItems([...localFixedCostItems, { id: `fc-${Date.now()}`, description: '', value: 0 }]);
  };

  const handleRemoveFixedCost = (id: string) => {
    setLocalFixedCostItems(localFixedCostItems.filter(item => item.id !== id));
  };

  const localTotalFixedCosts = useMemo(() => 
    localFixedCostItems.reduce((acc, item) => acc + (Number(item.value) || 0), 0),
    [localFixedCostItems]
  );

  const handleSave = () => {
    setFixedCostItems(localFixedCostItems);
    setMonthlyWorkHours(Number(localWorkHours));
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Configurar Custos Fixos">
      <div className="space-y-6">
        <div>
            <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">
                Liste todos os seus gastos fixos mensais. O total será usado para o rateio automático nos orçamentos.
            </p>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-2 mb-4 border rounded-md p-2 bg-gray-50 dark:bg-gray-700/50">
                {localFixedCostItems.map((item, index) => (
                    <div key={item.id} className="flex items-center gap-2">
                        <Input label="" id={`modal_fc_desc_${index}`} value={item.description} onChange={e => handleFixedCostChange(index, 'description', e.target.value)} placeholder="Descrição do Custo" className="flex-grow"/>
                        <Input label="" id={`modal_fc_val_${index}`} type="number" value={item.value} onChange={e => handleFixedCostChange(index, 'value', parseFloat(e.target.value) || 0)} placeholder="Valor" className="w-32" />
                        <button onClick={() => handleRemoveFixedCost(item.id)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900 rounded-full mt-4"><Icon name="trash" className="w-5 h-5"/></button>
                    </div>
                ))}
            </div>
            <Button onClick={handleAddFixedCost} variant="secondary" size="sm">Adicionar Custo</Button>

            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <span className="font-bold text-gray-800 dark:text-white">Total de Custos Fixos:</span>
                <span className="font-bold text-lg text-primary">{localTotalFixedCosts.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
        </div>
        
        <hr className="border-gray-200 dark:border-gray-700" />
        
        <Input 
          label="Horas de Trabalho Mensais"
          id="modal-monthly-work-hours"
          type="number"
          value={localWorkHours}
          onChange={(e) => setLocalWorkHours(Number(e.target.value))}
          placeholder="Ex: 160"
        />
        <div className="flex justify-end gap-4 pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleSave}>
            Salvar
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default FixedCostsSettingsModal;