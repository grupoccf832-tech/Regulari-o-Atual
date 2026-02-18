
import React, { useEffect, useState, useCallback } from 'react';
import { Lead, LeadStatus, TeamMember, Interaction, InteractionType } from '../../types';
import { getLeads, updateLeadStatus, deleteLead, getTeamMembers, addLeadInteraction, addQuote } from '../../services/apiClient';
import Spinner from '../ui/Spinner';
import Button from '../ui/Button';
import AddLeadModal from '../crm/AddLeadModal';
import KanbanColumn from '../crm/KanbanColumn';
import ConfirmationModal from '../ui/ConfirmationModal';
import LeadDetailModal from '../crm/LeadDetailModal';
import InteractionModal from '../crm/InteractionModal';
import { useAuth } from '../../hooks/useAuth';
import { ViewType } from '../layout/DashboardLayout';

interface CRMViewProps {
    setActiveView: (view: ViewType) => void;
}

const CRMView: React.FC<CRMViewProps> = ({ setActiveView }) => {
    const { user } = useAuth();
    const [leads, setLeads] = useState<Lead[]>([]);
    const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isInteractionModalOpen, setIsInteractionModalOpen] = useState(false);
    const [editingLead, setEditingLead] = useState<Lead | null>(null);
    const [deletingLeadId, setDeletingLeadId] = useState<string | null>(null);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

    const columns: LeadStatus[] = [
        LeadStatus.NOVO,
        LeadStatus.CONTATO_FEITO,
        LeadStatus.DIAGNOSTICO,
        LeadStatus.PROPOSTA_ENVIADA,
        LeadStatus.NEGOCIACAO,
        LeadStatus.FECHADO,
        LeadStatus.PERDIDO,
    ];

    const fetchInitialData = useCallback(async () => {
        try {
            setLoading(true);
            const [leadsData, membersData] = await Promise.all([getLeads(), getTeamMembers()]);
            setLeads(leadsData);
            setTeamMembers(membersData);
        } catch (error) {
            console.error("Failed to fetch initial CRM data:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchLeads = useCallback(async () => {
        try {
            const leadsData = await getLeads();
            setLeads(leadsData);
        } catch (error) {
            console.error("Failed to fetch leads:", error);
        }
    }, []);

    useEffect(() => {
        fetchInitialData();
    }, [fetchInitialData]);
    
    const handleSuccess = () => {
        setIsFormModalOpen(false);
        setEditingLead(null);
        fetchLeads();
    }

    const handleDragEnd = async (leadId: string, newStatus: LeadStatus) => {
        const originalLeads = [...leads];
        setLeads(prevLeads => 
            prevLeads.map(lead => 
                lead.id === leadId ? { ...lead, status: newStatus } : lead
            )
        );

        try {
            await updateLeadStatus(leadId, newStatus);
        } catch (error) {
            console.error("Failed to update lead status:", error);
            setLeads(originalLeads);
        }
    };

    const handleOpenAddModal = () => {
        setEditingLead(null);
        setIsFormModalOpen(true);
    };

    const handleOpenEditModal = (lead: Lead) => {
        setEditingLead(lead);
        setIsFormModalOpen(true);
    };

    const handleOpenDeleteModal = (leadId: string) => {
        setDeletingLeadId(leadId);
        setIsConfirmModalOpen(true);
    };
    
    const handleOpenDetailModal = (lead: Lead) => {
        setSelectedLead(lead);
        setIsDetailModalOpen(true);
    };

    const handleOpenInteractionModal = (lead: Lead) => {
        setSelectedLead(lead);
        setIsInteractionModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!deletingLeadId) return;
        try {
            await deleteLead(deletingLeadId);
            fetchLeads();
        } catch (error) {
            console.error("Failed to delete lead:", error);
        } finally {
            setIsConfirmModalOpen(false);
            setDeletingLeadId(null);
        }
    };

    const handleAddInteraction = async (leadId: string, text: string, type: InteractionType): Promise<void> => {
        if (!user) throw new Error("User not authenticated");
        try {
            await addLeadInteraction(leadId, text, user.id, type);
            // Refetch all leads to get updated interactions
            const updatedLeads = await getLeads();
            setLeads(updatedLeads);
            // Update the selected lead in the modal to show the new interaction instantly
            const updatedSelectedLead = updatedLeads.find(l => l.id === leadId);
            if (updatedSelectedLead) {
                setSelectedLead(updatedSelectedLead);
            }
        } catch (error) {
            console.error("Failed to add interaction:", error);
            // Optionally show an error to the user
        }
    };

    const handleCreateQuote = async (lead: Lead) => {
        if (!lead) return;
        try {
            await addQuote({
                leadId: lead.id,
                clientName: lead.name,
                servicesOfInterest: lead.servicesOfInterest,
                otherService: lead.otherService,
            });
            setIsDetailModalOpen(false);
            setActiveView('quotes');
        } catch (error) {
            console.error("Failed to create quote:", error);
        }
    };


    if (loading) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>;
    }

    return (
        <>
            <AddLeadModal 
                isOpen={isFormModalOpen}
                onClose={() => setIsFormModalOpen(false)}
                onSuccess={handleSuccess}
                leadToEdit={editingLead}
                teamMembers={teamMembers}
            />
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Confirmar Exclusão"
                message="Tem certeza que deseja excluir este lead? Esta ação não pode ser desfeita."
            />
            <LeadDetailModal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                lead={selectedLead}
                teamMembers={teamMembers}
                onCreateQuote={handleCreateQuote}
            />
            <InteractionModal
                isOpen={isInteractionModalOpen}
                onClose={() => setIsInteractionModalOpen(false)}
                lead={selectedLead}
                teamMembers={teamMembers}
                onAddInteraction={handleAddInteraction}
            />
            <div className="h-full flex flex-col">
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">CRM - Funil de Vendas</h2>
                    <Button onClick={handleOpenAddModal}>Novo Lead</Button>
                </div>
                
                <div className="flex-1 overflow-x-auto pb-4">
                    <div className="inline-flex h-full space-x-4">
                        {columns.map(status => (
                            <KanbanColumn
                                key={status}
                                status={status}
                                leads={leads.filter(lead => lead.status === status)}
                                teamMembers={teamMembers}
                                onDrop={handleDragEnd}
                                onEdit={handleOpenEditModal}
                                onDelete={handleOpenDeleteModal}
                                onViewDetails={handleOpenDetailModal}
                                onOpenInteractions={handleOpenInteractionModal}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default CRMView;