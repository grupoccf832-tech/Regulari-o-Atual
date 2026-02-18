
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useSettings } from '../../hooks/useSettings';
import { Quote, ProposalTemplate, Lead } from '../../types';
import Icon from '../ui/Icon';
import Button from '../ui/Button';

interface ProposalViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  quote: Quote | null;
  lead: Lead | null;
}

const EditableSection: React.FC<{ title: string; content: string; onContentChange: (newContent: string) => void; rows?: number }> = ({ title, content, onContentChange, rows = 5 }) => (
    <div className="proposal-section">
        <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-2">{title}</h2>
        <textarea
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            rows={rows}
        />
    </div>
);

const ProposalViewModal: React.FC<ProposalViewModalProps> = ({ isOpen, onClose, quote, lead }) => {
    const { proposalTemplate, companyName, companyCnpj, companyAddress, companyPhone, companyEmail, companyLogo, proposalCover } = useSettings();
    const [localTemplate, setLocalTemplate] = useState<ProposalTemplate>(proposalTemplate);
    
    useEffect(() => {
        if (isOpen) {
            setLocalTemplate(proposalTemplate);
        }
    }, [isOpen, proposalTemplate]);
    
    if (!isOpen || !quote || !lead) return null;

    const handlePrint = () => {
        window.print();
    };
    
    const handleContentChange = (field: keyof ProposalTemplate, value: string) => {
        setLocalTemplate(prev => ({ ...prev, [field]: value }));
    };

    return ReactDOM.createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 p-4">
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    .proposal-print-area, .proposal-print-area * { visibility: visible; }
                    .proposal-print-area { 
                        position: absolute; left: 0; top: 0; width: 100%; height: auto; 
                        margin: 0; padding: 0; border: none;
                    }
                    .no-print { display: none !important; }
                    textarea { 
                        border: 1px solid #ccc !important;
                        resize: none !important;
                        overflow: hidden !important;
                        background-color: white !important;
                        color: black !important;
                    }
                    .dark .proposal-print-area, .dark .proposal-print-area * {
                        background-color: white !important;
                        color: black !important;
                    }
                    .proposal-cover-container {
                        page-break-after: always;
                    }
                    .proposal-content {
                        padding: 20px;
                    }
                }
            `}</style>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl flex flex-col max-h-[95vh] relative">
                <div className="no-print flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Proposta Comercial: {quote.quoteNumber}</h3>
                    <div className="flex items-center gap-2">
                        <Button onClick={handlePrint} variant="secondary">
                            <Icon name="file-text" className="w-5 h-5"/>
                            Imprimir / Salvar PDF
                        </Button>
                        <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600">
                            <Icon name="close" className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div className="overflow-y-auto proposal-print-area text-gray-800 dark:text-gray-200">
                    {proposalCover && (
                        <div className="proposal-cover-container">
                           {proposalCover.type === 'image' && (
                                <img src={proposalCover.data} alt="Capa da Proposta" className="w-full h-auto" />
                           )}
                           {proposalCover.type === 'pdf' && (
                                <embed src={proposalCover.data} type="application/pdf" className="w-full h-[100vh]" />
                           )}
                        </div>
                    )}
                    
                    <div className="p-8 proposal-content">
                        <header className="flex items-center gap-6 pb-6 mb-6 border-b border-gray-200 dark:border-gray-700">
                            {companyLogo && <img src={companyLogo} alt="Logo" className="max-h-20 flex-shrink-0" />}
                            <div className="text-left text-sm">
                                <p className="font-bold text-lg">{companyName}</p>
                                <p>{companyCnpj}</p>
                                <p>{companyAddress}</p>
                                <p>{companyPhone} | {companyEmail}</p>
                            </div>
                        </header>
                        
                        <main className="space-y-6">
                            <h1 className="text-2xl font-bold text-center mb-6">Proposta Comercial</h1>
                            
                            <div className="mb-8 mt-4 border-y py-4 dark:border-gray-700">
                                <p className="text-sm font-bold mb-2 text-gray-600 dark:text-gray-400">PROPOSTA PARA:</p>
                                <p className="font-semibold text-xl">{lead.name}</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-sm mt-2 text-gray-700 dark:text-gray-300">
                                    <div>
                                    {lead.address && <p>{lead.address}, {lead.neighborhood}</p>}
                                    {lead.city && <p>{lead.city} - CEP: {lead.cep}</p>}
                                    </div>
                                    <div>
                                    {lead.phone && <p>Telefone: {lead.phone}</p>}
                                    {lead.email && <p>E-mail: {lead.email}</p>}
                                    </div>
                                </div>
                            </div>

                            <div className="proposal-section">
                                <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-2">1. Itens da Proposta</h2>
                                <ul className="list-disc pl-5 space-y-2">
                                    {quote.services.map(service => (
                                        <li key={service.id}>
                                            <span className="font-semibold">{service.description}</span>
                                            {service.subServices && service.subServices.length > 0 && (
                                                <ul className="list-circle pl-6 mt-1 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                                                    {service.subServices.map(sub => <li key={sub.id}>{sub.description}</li>)}
                                                </ul>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            
                            {Object.entries(localTemplate).map(([key, value]) => (
                            <EditableSection 
                                key={key}
                                title={{
                                    itemsNotIncluded: '2. Itens Não Inclusos',
                                    contractorObligations: '3. Obrigações do Contratante',
                                    paymentConditions: '4. Condições de Pagamento',
                                    teamMobilization: '5. Mobilização da Equipe',
                                    warranty: '6. Garantia',
                                    termAndAdjustment: '7. Prazo e Reajuste de Valores',
                                    confidentiality: '8. Confidencialidade',
                                    proposalValidity: '9. Validade da Proposta',
                                    proposalAcceptance: '10. Aceite da Proposta',
                                }[key] || `Seção`}
                                content={key === 'paymentConditions' 
                                    ? `Valor final: ${quote.finalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\nForma de pagamento: ${value}` 
                                    : value as string}
                                onContentChange={(newContent) => handleContentChange(key as keyof ProposalTemplate, newContent)}
                            />
                            ))}
                        </main>

                        <footer className="mt-16 pt-8">
                            <p className="text-center mb-16">Data: {new Date().toLocaleDateString('pt-BR')}</p>
                            <div className="flex justify-center">
                                <div className="w-3/4 max-w-sm text-center">
                                    <div className="h-16"></div>
                                    <div className="border-t-2 border-gray-700 dark:border-gray-400"></div>
                                    <p className="mt-2 font-semibold">{companyName}</p>
                                </div>
                            </div>
                        </footer>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default ProposalViewModal;
