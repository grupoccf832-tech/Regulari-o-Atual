
import React, { useState, useEffect, useMemo } from 'react';
import { Quote, QuoteServiceItem, VariableCost, QuoteStatus, SubServiceItem, Lead } from '../../types';
import { getQuote, updateQuote, deleteQuote, getLead } from '../../services/apiClient';
import { useSettings } from '../../hooks/useSettings';
import Spinner from '../ui/Spinner';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Icon from '../ui/Icon';
import FixedCostsSettingsModal from './FixedCostsSettingsModal';
import Select from '../ui/Select';
import ConfirmationModal from '../ui/ConfirmationModal';
import ProposalViewModal from './ProposalViewModal';

interface QuoteDetailViewProps {
  quoteId: string | null;
  onBack: () => void;
}

const formatCurrency = (value: number) => {
    return (value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

const CalculationRow: React.FC<{ label: string; value: string; isTotal?: boolean; action?: React.ReactNode; description?: string }> = ({ label, value, isTotal = false, action, description }) => (
    <div className={`flex justify-between items-start py-2 ${isTotal ? 'font-bold text-lg border-t border-gray-200 dark:border-gray-700 pt-3 mt-2' : 'text-sm'}`}>
        <div>
            <span className="text-gray-600 dark:text-gray-400 flex items-center gap-1.5">
                {label}
                {action}
            </span>
            {description && <span className="block text-xs text-gray-500 dark:text-gray-400 font-normal mt-0.5">{description}</span>}
        </div>
        <span className="text-gray-900 dark:text-white text-right whitespace-nowrap">{value}</span>
    </div>
);

const QuoteDetailView: React.FC<QuoteDetailViewProps> = ({ quoteId, onBack }) => {
    const [quote, setQuote] = useState<Quote | null>(null);
    const [lead, setLead] = useState<Lead | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
    const [isProposalModalOpen, setIsProposalModalOpen] = useState(false);
    const { totalMonthlyFixedCosts, monthlyWorkHours } = useSettings();
    const [expandedServices, setExpandedServices] = useState<Record<string, boolean>>({});

    useEffect(() => {
        const fetchQuoteAndLead = async () => {
            if (!quoteId) {
                onBack(); 
                return;
            }
            setLoading(true);
            try {
                const quoteData = await getQuote(quoteId);
                if (quoteData) {
                    setQuote(quoteData);

                    if (quoteData.leadId) {
                        const leadData = await getLead(quoteData.leadId);
                        if(leadData) setLead(leadData);
                    }

                    const initialExpanded: Record<string, boolean> = {};
                    quoteData.services.forEach(service => {
                        if (service.subServices && service.subServices.length > 0) {
                            initialExpanded[service.id] = true;
                        }
                    });
                    setExpandedServices(initialExpanded);
                } else {
                    console.error(`Quote with id ${quoteId} not found.`);
                    onBack();
                }
            } catch (error) {
                console.error("Failed to fetch quote:", error);
                onBack();
            } finally {
                setLoading(false);
            }
        };
        fetchQuoteAndLead();
    }, [quoteId, onBack]);

    const calculatedValues = useMemo(() => {
        if (!quote) return null;

        const totalServiceValue = quote.services.reduce((sum, service) => {
            const serviceValue = (service.subServices && service.subServices.length > 0)
                ? service.subServices.reduce((subSum, sub) => subSum + (Number(sub.value) || 0), 0)
                : (Number(service.value) || 0);
            return sum + serviceValue;
        }, 0);
        
        const totalVariableCosts = quote.variableCosts.reduce((sum, item) => sum + (Number(item.value) || 0), 0);
        
        const directCosts = totalServiceValue + totalVariableCosts;

        const costPerHour = (totalMonthlyFixedCosts > 0 && monthlyWorkHours > 0) ? totalMonthlyFixedCosts / monthlyWorkHours : 0;
        const projectTotalHours = (quote.daysToComplete || 0) * 8;
        const proratedFixedCost = costPerHour * projectTotalHours;

        const totalCost = directCosts + proratedFixedCost;
        
        const profitMarginValue = totalCost * ((quote.profitMarginPercentage || 0) / 100);
        const sellingPrice = totalCost + profitMarginValue;

        const taxValue = (quote.taxPercentage > 0) ? sellingPrice / (1 - (quote.taxPercentage / 100)) - sellingPrice : 0;
        const finalValue = sellingPrice + taxValue;

        return {
            totalServiceValue, totalVariableCosts, proratedFixedCost, costPerHour,
            projectTotalHours, totalCost, profitMarginValue, sellingPrice, taxValue, finalValue
        };
    }, [quote, totalMonthlyFixedCosts, monthlyWorkHours]);

    const handleInputChange = (field: keyof Quote, value: any) => {
        setQuote(prev => prev ? { ...prev, [field]: value } : null);
    };

    const handleItemChange = (list: 'services' | 'variableCosts', index: number, field: 'description' | 'value', value: any) => {
        if (!quote) return;
        const newList = [...quote[list]];
        const updatedItem = { ...newList[index], [field]: value };
        newList[index] = updatedItem as any;
        handleInputChange(list, newList);
    };
    
    const handleAddItem = (list: 'services' | 'variableCosts') => {
        if (!quote) return;
        const newItem = { id: `item-${Date.now()}`, description: '', value: 0 };
        handleInputChange(list, [...quote[list], newItem] as any);
    }
    
    const handleRemoveItem = (list: 'services' | 'variableCosts', index: number) => {
        if (!quote) return;
        const newList = (quote[list] as any[]).filter((_, i) => i !== index);
        handleInputChange(list, newList);
    }

    const handleAddSubService = (serviceIndex: number) => {
        if (!quote) return;
        const newServices = [...quote.services];
        const service = newServices[serviceIndex];
        const newSubService: SubServiceItem = { id: `sub-${Date.now()}`, description: '', value: 0 };
        
        if (!service.subServices) {
            service.subServices = [];
        }
        service.subServices.push(newSubService);
        
        setQuote({ ...quote, services: newServices });
        setExpandedServices(prev => ({ ...prev, [service.id]: true }));
    };

    const handleRemoveSubService = (serviceIndex: number, subServiceIndex: number) => {
        if (!quote) return;
        const newServices = [...quote.services];
        const service = newServices[serviceIndex];
        if (service.subServices) {
            service.subServices = service.subServices.filter((_, i) => i !== subServiceIndex);
            if (service.subServices.length === 0) {
                delete service.subServices; // Clean up if no sub-services left
            }
        }
        setQuote({ ...quote, services: newServices });
    };

    const handleSubServiceChange = (serviceIndex: number, subServiceIndex: number, field: 'description' | 'value', value: any) => {
        if (!quote) return;
        const newServices = [...quote.services];
        const service = newServices[serviceIndex];
        if (service.subServices) {
            const subService = service.subServices[subServiceIndex];
            (subService as any)[field] = value;
            setQuote({ ...quote, services: newServices });
        }
    };
    
    const handleSave = async () => {
        if (!quote || !calculatedValues) return;
        setLoading(true);
        try {
            const finalQuotePayload = {
                ...quote,
                ...calculatedValues,
                services: quote.services.map(service => {
                    const hasSubServices = service.subServices && service.subServices.length > 0;
                    const finalServiceValue = hasSubServices
                        ? service.subServices.reduce((acc, sub) => acc + (Number(sub.value) || 0), 0)
                        : Number(service.value) || 0;
                    return { ...service, value: finalServiceValue };
                }),
            };
            await updateQuote(finalQuotePayload);
            onBack();
        } catch (error) {
            console.error("Failed to save quote:", error);
        } finally {
            setLoading(false);
        }
    }

    const handleDelete = async () => {
        if (!quote || !quoteId) return;
        setLoading(true);
        try {
            await deleteQuote(quoteId);
            onBack();
        } catch (error) {
            console.error("Failed to delete quote:", error);
        } finally {
            setLoading(false);
            setIsConfirmDeleteOpen(false);
        }
    }

    if (loading || !quote) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>;
    }

    return (
        <>
            <FixedCostsSettingsModal isOpen={isSettingsModalOpen} onClose={() => setIsSettingsModalOpen(false)} />
            <ConfirmationModal isOpen={isConfirmDeleteOpen} onClose={() => setIsConfirmDeleteOpen(false)} onConfirm={handleDelete} title="Confirmar Exclusão" message="Tem certeza que deseja excluir este orçamento? Esta ação é irreversível." isConfirming={loading} />
            <ProposalViewModal isOpen={isProposalModalOpen} onClose={() => setIsProposalModalOpen(false)} quote={quote} lead={lead} />
            
            <div className="space-y-6">
                 <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-primary dark:hover:text-primary">
                            <Icon name="chevrons-left" className="w-5 h-5" /> Voltar para a lista
                        </button>
                        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">Orçamento: {quote.quoteNumber}</h2>
                        <p className="text-gray-500 dark:text-gray-400">Cliente: {quote.clientName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button onClick={() => setIsProposalModalOpen(true)} variant="secondary" disabled={loading || !lead}>Gerar Proposta</Button>
                        <Button onClick={handleSave} disabled={loading}>{loading ? <Spinner size="sm" /> : 'Salvar Orçamento'}</Button>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                    <div className="lg:col-span-2 space-y-6">
                        <Card title="Serviços / Custos Diretos">
                            <div className="space-y-4">
                                {quote.services.map((service, serviceIndex) => {
                                    const hasSubServices = service.subServices && service.subServices.length > 0;
                                    const serviceValue = hasSubServices ? service.subServices.reduce((acc, sub) => acc + (Number(sub.value) || 0), 0) : service.value;
                                    const isExpanded = expandedServices[service.id];

                                    return (
                                        <div key={service.id} className="p-3 border rounded-md border-gray-200 dark:border-gray-700">
                                            <div className="flex items-center gap-2">
                                                {hasSubServices && (
                                                    <button onClick={() => setExpandedServices(prev => ({ ...prev, [service.id]: !isExpanded }))} className="p-1 text-gray-500 hover:text-primary">
                                                        <Icon name="chevron-down" className={`w-5 h-5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                                                    </button>
                                                )}
                                                <Input label="" id={`serv_desc_${serviceIndex}`} value={service.description} onChange={e => handleItemChange('services', serviceIndex, 'description', e.target.value)} placeholder="Descrição do Serviço" className="flex-grow"/>
                                                <Input label="" id={`serv_val_${serviceIndex}`} type="number" value={serviceValue} onChange={e => handleItemChange('services', serviceIndex, 'value', parseFloat(e.target.value))} placeholder="Valor" className="w-32" disabled={hasSubServices}/>
                                                <button onClick={() => handleRemoveItem('services', serviceIndex)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900 rounded-full mt-4"><Icon name="trash" className="w-5 h-5"/></button>
                                            </div>
                                            <div className="flex justify-end mt-1">
                                                <Button onClick={() => handleAddSubService(serviceIndex)} variant="secondary" size="sm">+ Sub-serviço</Button>
                                            </div>

                                            {isExpanded && hasSubServices && (
                                                <div className="mt-3 pl-8 space-y-2 border-t pt-3 border-gray-200 dark:border-gray-700">
                                                    {service.subServices?.map((sub, subIndex) => (
                                                        <div key={sub.id} className="flex items-center gap-2">
                                                            <Input label="" id={`sub_desc_${subIndex}`} value={sub.description} onChange={e => handleSubServiceChange(serviceIndex, subIndex, 'description', e.target.value)} placeholder="Descrição do sub-serviço" className="flex-grow"/>
                                                            <Input label="" id={`sub_val_${subIndex}`} type="number" value={sub.value} onChange={e => handleSubServiceChange(serviceIndex, subIndex, 'value', parseFloat(e.target.value))} placeholder="Valor" className="w-32"/>
                                                            <button onClick={() => handleRemoveSubService(serviceIndex, subIndex)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900 rounded-full mt-4"><Icon name="trash" className="w-5 h-5"/></button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            <Button onClick={() => handleAddItem('services')} variant="secondary" size="sm" className="mt-4">Adicionar Serviço Principal</Button>
                        </Card>

                        <Card title="Custos Variáveis">
                            <div className="space-y-3">
                                {quote.variableCosts.map((item, index) => (
                                    <div key={item.id} className="flex items-center gap-2">
                                        <Input label="" id={`cost_desc_${index}`} value={item.description} onChange={e => handleItemChange('variableCosts', index, 'description', e.target.value)} placeholder="Descrição do Custo" className="flex-grow"/>
                                        <Input label="" id={`cost_val_${index}`} type="number" value={item.value} onChange={e => handleItemChange('variableCosts', index, 'value', parseFloat(e.target.value))} placeholder="Valor" className="w-32" />
                                        <button onClick={() => handleRemoveItem('variableCosts', index)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900 rounded-full mt-4"><Icon name="trash" className="w-5 h-5"/></button>
                                    </div>
                                ))}
                            </div>
                            <Button onClick={() => handleAddItem('variableCosts')} variant="secondary" size="sm" className="mt-4">Adicionar Custo Variável</Button>
                        </Card>

                        <Card title="Parâmetros de Precificação">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Select label="Status" id="status" value={quote.status} onChange={e => handleInputChange('status', e.target.value as QuoteStatus)}>
                                    {Object.values(QuoteStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                </Select>
                                <Input label="Dias para Conclusão" id="days" type="number" value={quote.daysToComplete} onChange={e => handleInputChange('daysToComplete', parseInt(e.target.value))} />
                                <Input label="Margem de Lucro (%)" id="margin" type="number" value={quote.profitMarginPercentage} onChange={e => handleInputChange('profitMarginPercentage', parseFloat(e.target.value))} />
                                <Input label="Imposto NF-e (%)" id="tax" type="number" value={quote.taxPercentage} onChange={e => handleInputChange('taxPercentage', parseFloat(e.target.value))} />
                            </div>
                        </Card>
                    </div>
                    
                    <div className="lg:sticky top-6">
                        <Card title="Cálculo Detalhado do Preço">
                            {calculatedValues && (
                                <div className="space-y-1">
                                    <CalculationRow label="(+) Custo de Serviços" value={formatCurrency(calculatedValues.totalServiceValue)} />
                                    <CalculationRow label="(+) Custos Variáveis" value={formatCurrency(calculatedValues.totalVariableCosts)} />
                                    <CalculationRow 
                                        label="(+) Custo Fixo Rateado" 
                                        value={formatCurrency(calculatedValues.proratedFixedCost)} 
                                        description={ (calculatedValues.projectTotalHours > 0 && calculatedValues.costPerHour > 0) ? `(${calculatedValues.projectTotalHours}h @ ${formatCurrency(calculatedValues.costPerHour)}/h)` : '' }
                                        action={ <button onClick={() => setIsSettingsModalOpen(true)} title="Configurar custos fixos" className="text-gray-400 hover:text-primary transition-colors"><Icon name="settings" className="w-4 h-4" /></button> }
                                    />
                                    <CalculationRow label="(=) Custo Total do Projeto" value={formatCurrency(calculatedValues.totalCost)} isTotal={true}/>
                                    <CalculationRow label="(+) Margem de Lucro" value={`${quote.profitMarginPercentage}% (${formatCurrency(calculatedValues.profitMarginValue)})`} />
                                    <CalculationRow label="(=) Preço de Venda" value={formatCurrency(calculatedValues.sellingPrice)} isTotal={true}/>
                                    <CalculationRow label="(+) Imposto NF-e" value={`${quote.taxPercentage}% (${formatCurrency(calculatedValues.taxValue)})`} />
                                    <CalculationRow label="(=) Valor Final com NF" value={formatCurrency(calculatedValues.finalValue)} isTotal={true}/>
                                </div>
                            )}
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
};

export default QuoteDetailView;