
import { Process, ProcessStatus, Lead, ServiceType, DashboardData, Alert, AlertType, ClientType, ServiceOfInterest, LeadStatus, LeadFormData, TeamMember, Interaction, InteractionType, Quote, QuoteStatus } from '../types';

// Simula a latência da rede
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

// --- MOCK DATA ---

const today = new Date();
const formatDate = (date: Date) => date.toISOString().split('T')[0];

const addDays = (date: Date, days: number) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}

const mockTeamMembers: TeamMember[] = [
    { id: 'user-1', name: 'Ana Silva', avatarUrl: 'https://i.pravatar.cc/150?u=ana' },
    { id: 'user-2', name: 'Carlos Lima', avatarUrl: 'https://i.pravatar.cc/150?u=carlos' },
    { id: 'user-3', name: 'Mariana Costa', avatarUrl: 'https://i.pravatar.cc/150?u=mariana' },
];

const mockProcesses: Process[] = [
  { id: '1', processNumber: 'REG-2024-001', clientName: 'Construtora Alfa', status: ProcessStatus.IN_PROGRESS, lastUpdate: '2024-07-22', responsible: 'Ana Silva', serviceType: ServiceType.IMOBILIARIA, dueDate: formatDate(addDays(today, 45)) },
  { id: '2', processNumber: 'REG-2024-002', clientName: 'Imobiliária Beta', status: ProcessStatus.PENDING, lastUpdate: '2024-07-21', responsible: 'Carlos Lima', serviceType: ServiceType.INSS, dueDate: formatDate(addDays(today, 60)) },
  { id: '3', processNumber: 'REG-2024-003', clientName: 'Shopping Center Gama', status: ProcessStatus.COMPLETED, lastUpdate: '2024-07-15', responsible: 'Ana Silva', serviceType: ServiceType.AVCB, dueDate: formatDate(addDays(today, -10)) },
  { id: '4', processNumber: 'REG-2024-004', clientName: 'Indústria Delta', status: ProcessStatus.CANCELED, lastUpdate: '2024-07-18', responsible: 'Mariana Costa', serviceType: ServiceType.AMBIENTAL, dueDate: formatDate(addDays(today, -5)) },
  { id: '5', processNumber: 'REG-2024-005', clientName: 'Residencial Epsilon', status: ProcessStatus.IN_PROGRESS, lastUpdate: '2024-07-23', responsible: 'Carlos Lima', serviceType: ServiceType.SANITARIA, dueDate: formatDate(addDays(today, 30)) },
  { id: '6', processNumber: 'REG-2024-006', clientName: 'Logística Express', status: ProcessStatus.OVERDUE, lastUpdate: '2024-06-20', responsible: 'Ana Silva', serviceType: ServiceType.AVCB, dueDate: formatDate(addDays(today, -15)) },
];

let mockLeads: Lead[] = [
    { id: '1', name: 'Construtora Alfa', email: 'contato@alfa.com', phone: '(11) 98765-4321', cep: '01311-000', address: 'Av. Paulista, 500', neighborhood: 'Bela Vista', city: 'São Paulo', responsibleId: 'user-1', since: '2022-01-15', clientType: ClientType.CONSTRUTORA, servicesOfInterest: [ServiceOfInterest.REGULARIZACAO], status: LeadStatus.FECHADO, estimatedValue: 150000, interactions: [
        { id: 'int-1', text: 'Primeira reunião realizada. Mostraram grande interesse na regularização completa do novo empreendimento.', date: '2022-01-15T10:00:00Z', authorId: 'user-1', type: InteractionType.MEETING },
        { id: 'int-2', text: 'Proposta enviada por e-mail.', date: '2022-01-20T15:30:00Z', authorId: 'user-1', type: InteractionType.EMAIL },
        { id: 'int-3', text: 'Contrato assinado.', date: '2022-02-01T11:00:00Z', authorId: 'user-1', type: InteractionType.OTHER },
    ], observations: 'Contato principal: Sr. Roberto, Diretor de Obras. Melhor horário para contato é no período da manhã.' },
    { id: '2', name: 'Imobiliária Beta', email: 'adm@betaimob.com', phone: '(21) 91234-5678', cep: '22070-010', address: 'Av. Vieira Souto, 100', neighborhood: 'Ipanema', city: 'Rio de Janeiro', responsibleId: 'user-2', since: '2023-05-20', clientType: ClientType.COMERCIO, servicesOfInterest: [ServiceOfInterest.INSS], status: LeadStatus.NEGOCIACAO, estimatedValue: 75000, interactions: [], observations: 'Aguardando aprovação do jurídico para fechar o contrato.' },
    { id: '3', name: 'Shopping Center Gama', email: 'juridico@gama.com', phone: '(31) 99999-8888', cep: '30110-044', address: 'Av. Afonso Pena, 1500', neighborhood: 'Centro', city: 'Belo Horizonte', responsibleId: 'user-1', since: '2021-11-01', clientType: ClientType.COMERCIO, servicesOfInterest: [ServiceOfInterest.AVCB, ServiceOfInterest.AMBIENTAL], status: LeadStatus.PROPOSTA_ENVIADA, estimatedValue: 45000, interactions: [
         { id: 'int-4', text: 'Apresentação da proposta para a diretoria. Feedback positivo.', date: '2021-11-10T14:00:00Z', authorId: 'user-1', type: InteractionType.MEETING }
    ] },
    { id: '4', name: 'Indústria Delta', email: 'compras@delta.ind', phone: '(41) 98888-7777', cep: '81020-430', address: 'R. João Bettega, 101', neighborhood: 'Portão', city: 'Curitiba', responsibleId: 'user-3', since: '2024-02-10', clientType: ClientType.INDUSTRIA, servicesOfInterest: [ServiceOfInterest.AMBIENTAL], status: LeadStatus.DIAGNOSTICO, estimatedValue: 95000, interactions: [] },
    { id: '5', name: 'Residencial Epsilon', email: 'sindico@epsilon.res', phone: '(51) 97777-6666', cep: '90010-110', address: 'R. dos Andradas, 202', neighborhood: 'Centro Histórico', city: 'Porto Alegre', responsibleId: 'user-2', since: '2023-09-30', clientType: ClientType.RESIDENCIAL, servicesOfInterest: [ServiceOfInterest.AVCB], status: LeadStatus.NOVO, estimatedValue: 12000, interactions: [] },
    // Fix: Corrected typo from SANITARIA to SANITaria to match enum definition.
    { id: '6', name: 'Dr. João Médico', email: 'joao@clinicavida.com', phone: '(61) 98888-5555', cep: '70390-100', address: 'SGAS I, Bloco A', neighborhood: 'Asa Sul', city: 'Brasília', responsibleId: 'user-1', since: '2024-06-01', clientType: ClientType.CLINICA, servicesOfInterest: [ServiceOfInterest.SANITaria, ServiceOfInterest.OUTROS], otherService: 'Alvará de Funcionamento', status: LeadStatus.CONTATO_FEITO, estimatedValue: 8000, interactions: [], observations: 'Entrar em contato preferencialmente via WhatsApp.' },
    // Fix: Corrected typo from SANITARIA to SANITaria to match enum definition.
    { id: '7', name: 'Restaurante Sabor Divino', email: 'gerencia@sabordivino.com', phone: '(71) 98765-1234', cep: '40026-010', address: 'Largo do Pelourinho, 303', neighborhood: 'Pelourinho', city: 'Salvador', responsibleId: 'user-3', since: '2024-07-10', clientType: ClientType.RESTAURANTE, servicesOfInterest: [ServiceOfInterest.SANITaria], status: LeadStatus.NOVO, estimatedValue: 5000, interactions: [] },
    { id: '8', name: 'Investidor Carlos Borges', email: 'carlos.borges@invest.com', phone: '(81) 91122-3344', cep: '51020-000', address: 'Av. Boa Viagem, 404', neighborhood: 'Boa Viagem', city: 'Recife', responsibleId: 'user-2', since: '2024-07-15', clientType: ClientType.INVESTIDOR, servicesOfInterest: [ServiceOfInterest.REGULARIZACAO], status: LeadStatus.DIAGNOSTICO, estimatedValue: 250000, interactions: [] },
    { id: '9', name: 'Empresário Silva e Filhos', email: 'contato@silvaefilhos.com', phone: '(91) 95566-7788', cep: '66013-060', address: 'Av. Pres. Vargas, 505', neighborhood: 'Campina', city: 'Belém', responsibleId: 'user-1', since: '2024-07-20', clientType: ClientType.EMPRESARIO, servicesOfInterest: [ServiceOfInterest.OUTROS], otherService: 'Planejamento Societário', status: LeadStatus.PERDIDO, estimatedValue: 30000, interactions: [], observations: 'Cliente optou por solução interna.' },
];

let mockQuotes: Quote[] = [
    {
        id: 'quote-1', quoteNumber: 'ORC-2024-0001', leadId: '3', clientName: 'Shopping Center Gama', status: QuoteStatus.SENT,
        createdAt: addDays(today, -20).toISOString(), validUntil: addDays(today, 10).toISOString(),
        services: [
            {
                id: 's1', description: 'AVCB', value: 30000,
                subServices: [
                    { id: 'ss1', description: 'Elaboração de Projeto Técnico', value: 12000 },
                    { id: 'ss2', description: 'Instalação de Equipamentos', value: 15000 },
                    { id: 'ss3', description: 'Vistoria e Aprovação', value: 3000 },
                ]
            }, 
            {
                id: 's2', description: 'Licença Ambiental', value: 15000
            }
        ],
        variableCosts: [{id: 'vc1', description: 'Taxa ART', value: 250}],
        daysToComplete: 20, profitMarginPercentage: 40, taxPercentage: 6,
        totalServiceValue: 45000, totalVariableCosts: 250, proratedFixedCost: 10000, totalCost: 55250, profitMarginValue: 22100,
        sellingPrice: 77350, taxValue: 4937.23, finalValue: 82287.23,
    },
    {
        id: 'quote-2', quoteNumber: 'ORC-2024-0002', leadId: '2', clientName: 'Imobiliária Beta', status: QuoteStatus.NEGOCIATING,
        createdAt: addDays(today, -15).toISOString(), validUntil: addDays(today, 15).toISOString(),
        services: [{id: 's1', description: 'INSS de Obra', value: 60000}],
        variableCosts: [],
        daysToComplete: 45, profitMarginPercentage: 35, taxPercentage: 6.5,
        totalServiceValue: 60000, totalVariableCosts: 0, proratedFixedCost: 22500, totalCost: 82500, profitMarginValue: 28875,
        sellingPrice: 111375, taxValue: 7729.41, finalValue: 119104.41,
    },
    {
        id: 'quote-3', quoteNumber: 'ORC-2024-0003', leadId: '4', clientName: 'Indústria Delta', status: QuoteStatus.APPROVED,
        createdAt: addDays(today, -5).toISOString(), validUntil: addDays(today, 25).toISOString(),
        services: [{id: 's1', description: 'Licenciamento Ambiental Completo', value: 80000}],
        variableCosts: [{id: 'vc1', description: 'Consultoria Externa', value: 5000}],
        daysToComplete: 90, profitMarginPercentage: 50, taxPercentage: 7,
        totalServiceValue: 80000, totalVariableCosts: 5000, proratedFixedCost: 45000, totalCost: 130000, profitMarginValue: 65000,
        sellingPrice: 195000, taxValue: 14677.42, finalValue: 209677.42,
    },
     {
        id: 'quote-4', quoteNumber: 'ORC-2024-0004', leadId: '8', clientName: 'Investidor Carlos Borges', status: QuoteStatus.TECHNICAL_DIAGNOSIS,
        createdAt: addDays(today, -2).toISOString(), validUntil: addDays(today, 28).toISOString(),
        services: [{id: 's1', description: 'Análise de Viabilidade e Regularização', value: 200000}],
        variableCosts: [],
        daysToComplete: 60, profitMarginPercentage: 40, taxPercentage: 6,
        totalServiceValue: 200000, totalVariableCosts: 0, proratedFixedCost: 30000, totalCost: 230000, profitMarginValue: 92000,
        sellingPrice: 322000, taxValue: 20553.19, finalValue: 342553.19,
    },
];

const mockAlerts: Alert[] = [
    { id: 'a1', type: AlertType.AVCB, clientName: 'Shopping Center Gama', description: 'AVCB principal vence em breve.', dueDate: formatDate(addDays(today, 25)) },
    { id: 'a2', type: AlertType.SANITARIA, clientName: 'Restaurante Sabor Divino', description: 'Renovação da licença sanitária.', dueDate: formatDate(addDays(today, 5)) },
    { id: 'a3', type: AlertType.AMBIENTAL, clientName: 'Indústria Delta', description: 'Licença de Operação (LO) a vencer.', dueDate: formatDate(addDays(today, 80)) },
    { id: 'a4', type: AlertType.CONTRATO, clientName: 'Construtora Alfa', description: 'Contrato de assessoria mensal.', dueDate: formatDate(addDays(today, -2)) },
];

// --- API FUNCTIONS ---

export const getTeamMembers = async (): Promise<TeamMember[]> => {
    await delay(200);
    return mockTeamMembers;
};

export const fetchAddressByCEP = async (cep: string): Promise<any> => {
    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        if (!response.ok) {
            throw new Error('CEP não encontrado');
        }
        const data = await response.json();
        if (data.erro) {
            throw new Error('CEP inválido');
        }
        return data;
    } catch (error) {
        console.error("Failed to fetch address by CEP:", error);
        throw error;
    }
};

export const getDashboardData = async (): Promise<DashboardData> => {
    await delay(1500);
    return {
        kpis: {
            monthlyRevenue: 85450.75,
            annualRevenue: 758340.50,
            averageMargin: 42.5,
            activeContracts: 32,
            salesPipeline: 185200.00,
            cashFlow: 35820.30,
            overdueProjects: mockProcesses.filter(p => p.status === ProcessStatus.OVERDUE).length,
        },
        alerts: [...mockAlerts].sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
        charts: {
            revenueByService: [
                { service: ServiceType.IMOBILIARIA, value: 28500 },
                { service: ServiceType.AVCB, value: 15200 },
                { service: ServiceType.AMBIENTAL, value: 22000 },
                { service: ServiceType.INSS, value: 11500 },
                { service: ServiceType.SANITARIA, value: 8250.75 },
            ],
            marginByService: [
                { service: ServiceType.IMOBILIARIA, value: 48 },
                { service: ServiceType.AVCB, value: 35 },
                { service: ServiceType.AMBIENTAL, value: 55 },
                { service: ServiceType.INSS, value: 38 },
                { service: ServiceType.SANITARIA, value: 40 },
            ],
            salesConversion: { leads: 80, converted: 25 },
            avgIssuanceTime: [
                { service: ServiceType.IMOBILIARIA, days: 120 },
                { service: ServiceType.AVCB, days: 30 },
                { service: ServiceType.AMBIENTAL, days: 180 },
                { service: ServiceType.INSS, days: 90 },
                { service: ServiceType.SANITARIA, days: 45 },
            ]
        },
        recentProcesses: [...mockProcesses].sort((a, b) => new Date(b.lastUpdate).getTime() - new Date(a.lastUpdate).getTime()).slice(0, 5),
    };
};


export const getRecentProcesses = async (limit: number = 5) => {
    await delay(1200);
    return [...mockProcesses].sort((a, b) => new Date(b.lastUpdate).getTime() - new Date(a.lastUpdate).getTime()).slice(0, limit);
};

export const getLeads = async (): Promise<Lead[]> => {
    await delay(1000);
    return [...mockLeads];
};

export const getLead = async (id: string): Promise<Lead | undefined> => {
    await delay(300);
    return mockLeads.find(l => l.id === id);
};

export const addLead = async (leadData: LeadFormData): Promise<Lead> => {
    await delay(500);
    const newLead: Lead = {
        ...leadData,
        id: String(mockLeads.length + 1 + Math.random()),
        since: new Date().toISOString().split('T')[0],
        status: LeadStatus.NOVO,
        interactions: [],
    };
    mockLeads.unshift(newLead);
    return newLead;
};

export const updateLead = async (leadId: string, leadData: LeadFormData): Promise<Lead> => {
    await delay(500);
    const leadIndex = mockLeads.findIndex(l => l.id === leadId);
    if (leadIndex !== -1) {
        mockLeads[leadIndex] = { ...mockLeads[leadIndex], ...leadData };
        return mockLeads[leadIndex];
    }
    throw new Error("Lead not found for update");
};

export const deleteLead = async (leadId: string): Promise<void> => {
    await delay(500);
    const initialLength = mockLeads.length;
    mockLeads = mockLeads.filter(l => l.id !== leadId);
    if (mockLeads.length === initialLength) {
        throw new Error("Lead not found for deletion");
    }
};


export const updateLeadStatus = async (leadId: string, newStatus: LeadStatus): Promise<Lead> => {
    await delay(300);
    const leadIndex = mockLeads.findIndex(l => l.id === leadId);
    if (leadIndex !== -1) {
        mockLeads[leadIndex].status = newStatus;
        return mockLeads[leadIndex];
    }
    throw new Error("Lead not found");
};

export const addLeadInteraction = async (leadId: string, text: string, authorId: string, type: InteractionType): Promise<Interaction> => {
    await delay(400);
    const leadIndex = mockLeads.findIndex(l => l.id === leadId);
    if (leadIndex !== -1) {
        const newInteraction: Interaction = {
            id: `int-${Date.now()}`,
            text,
            authorId,
            date: new Date().toISOString(),
            type,
        };
        mockLeads[leadIndex].interactions.unshift(newInteraction);
        return newInteraction;
    }
    throw new Error("Lead not found for adding interaction");
};

// --- QUOTES API ---

export const getQuotes = async (): Promise<Quote[]> => {
    await delay(800);
    return [...mockQuotes].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const getQuote = async (id: string): Promise<Quote | undefined> => {
    await delay(500);
    return mockQuotes.find(q => q.id === id);
}

const syncQuoteStatusToLead = (leadId: string, quoteStatus: QuoteStatus) => {
    const statusMap: Partial<Record<QuoteStatus, LeadStatus>> = {
        [QuoteStatus.SENT]: LeadStatus.PROPOSTA_ENVIADA,
        [QuoteStatus.NEGOCIATING]: LeadStatus.NEGOCIACAO,
        [QuoteStatus.APPROVED]: LeadStatus.FECHADO,
        [QuoteStatus.REJECTED]: LeadStatus.PERDIDO,
    };

    const newLeadStatus = statusMap[quoteStatus];
    if (newLeadStatus) {
        const leadIndex = mockLeads.findIndex(l => l.id === leadId);
        if (leadIndex !== -1) {
            mockLeads[leadIndex].status = newLeadStatus;
        }
    }
};

const syncQuoteValueToLead = (leadId: string, finalValue: number) => {
    const leadIndex = mockLeads.findIndex(l => l.id === leadId);
    if (leadIndex !== -1) {
        mockLeads[leadIndex].estimatedValue = finalValue;
    }
};

export const updateQuote = async (quote: Quote): Promise<Quote> => {
    await delay(500);
    const index = mockQuotes.findIndex(q => q.id === quote.id);
    if (index !== -1) {
        mockQuotes[index] = quote;
        // Sync status with CRM Lead
        syncQuoteStatusToLead(quote.leadId, quote.status);
        // Sync final value with CRM Lead
        syncQuoteValueToLead(quote.leadId, quote.finalValue);
        return quote;
    }
    throw new Error("Quote not found");
}

export const addQuote = async (leadInfo: { 
    leadId: string; 
    clientName: string;
    servicesOfInterest?: ServiceOfInterest[];
    otherService?: string;
}): Promise<Quote> => {
    await delay(500);
    const now = new Date();
    const { leadId, clientName, servicesOfInterest, otherService } = leadInfo;

    let serviceItems: { id: string; description: string; value: number; }[] = [];

    if (servicesOfInterest && servicesOfInterest.length > 0) {
        serviceItems = servicesOfInterest.map((service, index) => {
            const description = service === ServiceOfInterest.OUTROS && otherService ? otherService : service;
            return {
                id: `svc-${Date.now()}-${index}`,
                description: description || 'Serviço a detalhar',
                value: 0
            };
        });
    } else {
        serviceItems.push({
            id: `svc-${Date.now()}`,
            description: 'Serviço Inicial (a editar)',
            value: 0
        });
    }

    const newQuote: Quote = {
        id: `quote-${Date.now()}`,
        quoteNumber: `ORC-${now.getFullYear()}-${String(mockQuotes.length + 1).padStart(4, '0')}`,
        leadId,
        clientName,
        status: QuoteStatus.DRAFT,
        createdAt: now.toISOString(),
        validUntil: addDays(now, 30).toISOString(),
        services: serviceItems,
        variableCosts: [],
        daysToComplete: 10,
        profitMarginPercentage: 30,
        taxPercentage: 6,
        totalServiceValue: 0,
        totalVariableCosts: 0,
        proratedFixedCost: 0,
        totalCost: 0,
        profitMarginValue: 0,
        sellingPrice: 0,
        taxValue: 0,
        finalValue: 0,
    };
    mockQuotes.unshift(newQuote);
    return newQuote;
}

export const deleteQuote = async (quoteId: string): Promise<void> => {
    await delay(500);
    const initialLength = mockQuotes.length;
    mockQuotes = mockQuotes.filter(q => q.id !== quoteId);
    if (mockQuotes.length === initialLength) {
        throw new Error("Quote not found for deletion");
    }
};