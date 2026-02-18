
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
  companyId: string;
}

export interface Company {
  id: string;
  name: string;
}

export enum ProcessStatus {
  PENDING = 'Pendente',
  IN_PROGRESS = 'Em Andamento',
  COMPLETED = 'Concluído',
  CANCELED = 'Cancelado',
  OVERDUE = 'Atrasado',
}

export enum ServiceType {
    INSS = 'INSS de Obra',
    AVCB = 'AVCB / CLCB',
    AMBIENTAL = 'Lic. Ambiental',
    IMOBILIARIA = 'Reg. Imobiliária',
    CONFORMIDADE = 'Conformidade',
    SANITARIA = 'Lic. Sanitária',
}

export interface Process {
  id: string;
  processNumber: string;
  clientName: string;
  status: ProcessStatus;
  lastUpdate: string;
  responsible: string;
  serviceType: ServiceType;
  dueDate: string;
}

export enum ClientType {
  CONSTRUTORA = 'Construtora',
  INVESTIDOR = 'Investidor',
  EMPRESARIO = 'Empresário',
  CLINICA = 'Clínica',
  RESTAURANTE = 'Restaurante',
  INDUSTRIA = 'Indústria',
  COMERCIO = 'Comércio',
  RESIDENCIAL = 'Residencial',
}

export enum ServiceOfInterest {
  INSS = 'INSS de Obra',
  AVCB = 'AVCB/CLCB',
  AMBIENTAL = 'Licenciamento Ambiental',
  REGULARIZACAO = 'Regularização Completa',
  SANITaria = 'Licença Sanitária',
  OUTROS = 'Outros',
}

export enum LeadStatus {
  NOVO = 'Novo',
  CONTATO_FEITO = 'Contato Feito',
  DIAGNOSTICO = 'Diagnóstico',
  PROPOSTA_ENVIADA = 'Proposta Enviada',
  NEGOCIACAO = 'Negociação',
  FECHADO = 'Fechado',
  PERDIDO = 'Perdido',
}

export interface TeamMember {
  id: string;
  name: string;
  avatarUrl: string;
}

export enum InteractionType {
  PHONE = 'Telefone',
  WHATSAPP = 'WhatsApp',
  EMAIL = 'E-mail',
  MEETING = 'Reunião',
  OTHER = 'Outro',
}

export interface Interaction {
  id: string;
  text: string;
  date: string;
  authorId: string;
  type: InteractionType;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  cep: string;
  address: string;
  neighborhood: string;
  city: string;
  responsibleId: string;
  clientType: ClientType;
  servicesOfInterest: ServiceOfInterest[];
  otherService?: string;
  observations?: string;
  estimatedValue: number;
  since: string;
  status: LeadStatus;
  interactions: Interaction[];
}

export type LeadFormData = Omit<Lead, 'id' | 'since' | 'status' | 'interactions'>;

export enum AlertType {
    AVCB = 'AVCB/CLCB',
    SANITARIA = 'Licença Sanitária',
    AMBIENTAL = 'Licença Ambiental',
    CONTRATO = 'Contrato Recorrente',
}

export interface Alert {
    id: string;
    type: AlertType;
    clientName: string;
    description: string;
    dueDate: string;
}

export interface DashboardData {
    kpis: {
        monthlyRevenue: number;
        annualRevenue: number;
        averageMargin: number;
        activeContracts: number;
        salesPipeline: number;
        cashFlow: number;
        overdueProjects: number;
    };
    alerts: Alert[];
    charts: {
        revenueByService: { service: ServiceType, value: number }[];
        marginByService: { service: ServiceType, value: number }[];
        salesConversion: { leads: number; converted: number };
        avgIssuanceTime: { service: ServiceType, days: number }[];
    };
    recentProcesses: Process[];
}

export enum QuoteStatus {
    DRAFT = 'Rascunho',
    TECHNICAL_DIAGNOSIS = 'Em Diagnóstico Técnico',
    AWAITING_DOCUMENTS = 'Aguardando Documentos',
    SENT = 'Enviado',
    NEGOCIATING = 'Em Negociação',
    APPROVED = 'Aprovado',
    REJECTED = 'Reprovado',
}

export interface SubServiceItem {
    id: string;
    description: string;
    value: number;
}

export interface QuoteServiceItem {
    id: string;
    description: string;
    value: number;
    subServices?: SubServiceItem[];
}

export interface VariableCost {
    id: string;
    description: string;
    value: number;
}

export interface FixedCostItem {
    id: string;
    description: string;
    value: number;
}

export interface Quote {
    id: string;
    quoteNumber: string;
    leadId: string;
    clientName: string;
    status: QuoteStatus;
    createdAt: string;
    validUntil: string;
    
    // Input fields
    services: QuoteServiceItem[];
    variableCosts: VariableCost[];
    daysToComplete: number;
    profitMarginPercentage: number;
    taxPercentage: number;
    
    // Calculated fields
    totalServiceValue: number;
    totalVariableCosts: number;
    proratedFixedCost: number;
    totalCost: number;
    profitMarginValue: number;
    sellingPrice: number;
    taxValue: number;
    finalValue: number;
}

export interface ProposalTemplate {
    itemsNotIncluded: string;
    contractorObligations: string;
    paymentConditions: string;
    teamMobilization: string;
    warranty: string;
    termAndAdjustment: string;
    confidentiality: string;
    proposalValidity: string;
    proposalAcceptance: string;
}
