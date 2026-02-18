
import React, { useEffect, useState, useCallback } from 'react';
import { Quote, QuoteStatus, Lead } from '../../types';
import { getQuotes, deleteQuote, addQuote } from '../../services/apiClient';
import Card from '../ui/Card';
import Spinner from '../ui/Spinner';
import Button from '../ui/Button';
import QuoteDetailView from '../quotes/QuoteDetailView';
import ConfirmationModal from '../ui/ConfirmationModal';
import Icon from '../ui/Icon';
import SelectLeadModal from '../quotes/SelectLeadModal';
import ProposalTemplateModal from '../quotes/ProposalTemplateModal';

const StatusBadge: React.FC<{ status: QuoteStatus }> = ({ status }) => {
    const colorClasses: Record<QuoteStatus, string> = {
        [QuoteStatus.DRAFT]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        [QuoteStatus.TECHNICAL_DIAGNOSIS]: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300',
        [QuoteStatus.AWAITING_DOCUMENTS]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
        [QuoteStatus.SENT]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
        [QuoteStatus.NEGOCIATING]: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
        [QuoteStatus.APPROVED]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        [QuoteStatus.REJECTED]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    };
    return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClasses[status]}`}>{status}</span>;
}

const QuotesListView: React.FC<{
    onSelectQuote: (id: string) => void;
    onNewQuote: () => void;
    onDeleteQuote: (id: string) => void;
    onConfigureTemplate: () => void;
    quotes: Quote[];
    loading: boolean;
}> = ({ onSelectQuote, onNewQuote, onDeleteQuote, onConfigureTemplate, quotes, loading }) => {
    
    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Gestão de Orçamentos</h2>
                <div className="flex items-center gap-2">
                    <Button onClick={onConfigureTemplate} variant="secondary">Configurar Proposta</Button>
                    <Button onClick={onNewQuote}>Novo Orçamento</Button>
                </div>
            </div>
            <Card>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Nº Orçamento</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Cliente</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Valor Final</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Data</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {quotes?.map(quote => (
                                <tr key={quote.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{quote.quoteNumber}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{quote.clientName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{quote.finalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(quote.createdAt).toLocaleDateString('pt-BR')}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm"><StatusBadge status={quote.status} /></td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => onSelectQuote(quote.id)} className="text-primary hover:text-primary-hover p-1" title="Ver Detalhes">
                                                <Icon name="edit" className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => onDeleteQuote(quote.id)} className="text-red-500 hover:text-red-700 p-1" title="Excluir Orçamento">
                                                <Icon name="trash" className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {(!quotes || quotes.length === 0) && (
                        <div className="text-center py-10">
                            <p className="text-gray-500 dark:text-gray-400">Nenhum orçamento encontrado.</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Crie um orçamento a partir de um lead no funil de vendas ou clique em "Novo Orçamento".</p>
                        </div>
                     )}
                </div>
            </Card>
        </div>
    );
};


const QuotesView: React.FC = () => {
    const [activeView, setActiveView] = useState<'list' | 'detail'>('list');
    const [selectedQuoteId, setSelectedQuoteId] = useState<string | null>(null);
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingQuoteId, setDeletingQuoteId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSelectLeadModalOpen, setIsSelectLeadModalOpen] = useState(false);
    const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);

    const fetchQuotes = useCallback(async () => {
        try {
            setLoading(true);
            const quotesData = await getQuotes();
            setQuotes(quotesData);
        } catch (error) {
            console.error("Failed to fetch quotes:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if(activeView === 'list') {
            fetchQuotes();
        }
    }, [activeView, fetchQuotes]);

    const handleSelectQuote = (id: string) => {
        setSelectedQuoteId(id);
        setActiveView('detail');
    };

    const handleNewQuote = () => {
        setIsSelectLeadModalOpen(true);
    };

    const handleLeadSelectedForQuote = async (lead: Lead) => {
        setIsSelectLeadModalOpen(false);
        setLoading(true);
        try {
            const newQuote = await addQuote({
                leadId: lead.id,
                clientName: lead.name,
                servicesOfInterest: lead.servicesOfInterest,
                otherService: lead.otherService,
            });
            setSelectedQuoteId(newQuote.id);
            setActiveView('detail');
        } catch (error) {
            console.error("Failed to create quote from lead:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleBackToList = useCallback(() => {
        setSelectedQuoteId(null);
        setActiveView('list');
    }, []);

    const handleDeleteQuote = (id: string) => {
        setDeletingQuoteId(id);
    };

    const handleConfirmDelete = async () => {
        if (!deletingQuoteId) return;
        setIsDeleting(true);
        try {
            await deleteQuote(deletingQuoteId);
            fetchQuotes(); // Re-fetch list
        } catch (error) {
            console.error("Failed to delete quote:", error);
        } finally {
            setIsDeleting(false);
            setDeletingQuoteId(null);
        }
    };


    if (activeView === 'detail') {
        return <QuoteDetailView quoteId={selectedQuoteId} onBack={handleBackToList} />;
    }

    return (
        <>
            <ConfirmationModal
                isOpen={!!deletingQuoteId}
                onClose={() => setDeletingQuoteId(null)}
                onConfirm={handleConfirmDelete}
                title="Confirmar Exclusão"
                message="Tem certeza que deseja excluir este orçamento? Esta ação é irreversível."
                isConfirming={isDeleting}
            />
            <SelectLeadModal
                isOpen={isSelectLeadModalOpen}
                onClose={() => setIsSelectLeadModalOpen(false)}
                onSelectLead={handleLeadSelectedForQuote}
            />
            <ProposalTemplateModal 
                isOpen={isTemplateModalOpen}
                onClose={() => setIsTemplateModalOpen(false)}
            />
            <QuotesListView 
                onSelectQuote={handleSelectQuote} 
                onNewQuote={handleNewQuote}
                onDeleteQuote={handleDeleteQuote}
                onConfigureTemplate={() => setIsTemplateModalOpen(true)}
                quotes={quotes}
                loading={loading}
            />
        </>
    );
}

export default QuotesView;