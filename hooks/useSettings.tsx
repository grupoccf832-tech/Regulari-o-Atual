
import React, { createContext, useState, useContext, useEffect, ReactNode, useMemo } from 'react';
import { FixedCostItem, ProposalTemplate } from '../types';

export interface ProposalCover {
    data: string; // base64 data URL
    type: 'image' | 'pdf';
}

// Helper to get item from localStorage safely
const getItemFromStorage = (key: string, defaultValue: any): any => {
    if (typeof window !== 'undefined') {
        const item = localStorage.getItem(key);
         if (item === null) return defaultValue;
        try {
            return JSON.parse(item);
        } catch (e) {
            // If it's not a valid JSON, it might be a simple string.
            return item;
        }
    }
    return defaultValue;
};

const getDerivedColors = (hex: string) => {
    const fallback = {
      primary: '#10b981',
      primaryHover: '#059669',
      primaryText: '#ffffff',
      primaryLightBg: 'rgba(16, 185, 129, 0.1)',
    };

    if (!hex || !/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(hex)) return fallback;

    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
      r = parseInt(hex.substring(1, 3), 16);
      g = parseInt(hex.substring(3, 5), 16);
      b = parseInt(hex.substring(5, 7), 16);
    }

    const factor = 0.8;
    const hoverR = Math.max(0, Math.floor(r * factor));
    const hoverG = Math.max(0, Math.floor(g * factor));
    const hoverB = Math.max(0, Math.floor(b * factor));
    const primaryHover = `#${(hoverR).toString(16).padStart(2, '0')}${(hoverG).toString(16).padStart(2, '0')}${(hoverB).toString(16).padStart(2, '0')}`;
    
    const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
    const primaryText = (yiq >= 128) ? '#000000' : '#ffffff';
    
    const primaryLightBg = `rgba(${r}, ${g}, ${b}, 0.1)`;
    
    return { primary: hex, primaryHover, primaryText, primaryLightBg };
};


interface SettingsContextType {
  companyName: string;
  setCompanyName: (name: string) => void;
  companyCnpj: string;
  setCompanyCnpj: (cnpj: string) => void;
  companyAddress: string;
  setCompanyAddress: (address: string) => void;
  companyPhone: string;
  setCompanyPhone: (phone: string) => void;
  companyEmail: string;
  setCompanyEmail: (email: string) => void;
  geminiApiKey: string;
  setGeminiApiKey: (key: string) => void;
  openAIApiKey: string;
  setOpenAIApiKey: (key: string) => void;
  n8nClientWebhook: string;
  setN8nClientWebhook: (url: string) => void;
  n8nProcessWebhook: string;
  setN8nProcessWebhook: (url: string) => void;
  monthlyGoal: number;
  setMonthlyGoal: (goal: number) => void;
  activeMenuColor: string;
  setActiveMenuColor: (color: string) => void;
  companyLogo: string | null;
  setCompanyLogo: (logo: string | null) => void;
  proposalCover: ProposalCover | null;
  setProposalCover: (cover: ProposalCover | null) => void;
  fixedCostItems: FixedCostItem[];
  setFixedCostItems: (items: FixedCostItem[]) => void;
  totalMonthlyFixedCosts: number;
  monthlyWorkHours: number;
  setMonthlyWorkHours: (hours: number) => void;
  proposalTemplate: ProposalTemplate;
  setProposalTemplate: (template: ProposalTemplate) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const defaultProposalTemplate: ProposalTemplate = {
    itemsNotIncluded: "- Taxas de órgãos públicos.\n- Custos com deslocamento para vistorias fora do município.\n- Autenticações de documentos em cartório.",
    contractorObligations: "- Fornecer todos os documentos e informações solicitadas em tempo hábil.\n- Realizar os pagamentos nas datas acordadas.\n- Designar um responsável para acompanhar o andamento dos serviços.",
    paymentConditions: "- 50% de entrada na assinatura do contrato.\n- 50% na conclusão e entrega da documentação.",
    teamMobilization: "Nossa equipe iniciará os trabalhos em até 2 dias úteis após a confirmação do pagamento inicial e o recebimento da documentação necessária.",
    warranty: "Garantimos a conformidade de todos os serviços prestados com a legislação vigente e as normas técnicas aplicáveis na data de sua execução. Nossa responsabilidade técnica está coberta por apólice de seguro e registrada via ART/RRT.",
    termAndAdjustment: "Os valores desta proposta são fixos e não sofrerão reajuste por um período de 12 meses. Após este período, caso o projeto ainda esteja em andamento por motivos não atribuíveis à nossa empresa, os valores poderão ser reajustados pelo índice IGPM/FGV.",
    confidentiality: "Todas as informações fornecidas pelo CONTRATANTE serão tratadas com o mais absoluto sigilo e utilizadas exclusivamente para a execução dos serviços descritos nesta proposta.",
    proposalValidity: "Esta proposta é válida por 15 (quinze) dias corridos a contar da data de sua emissão.",
    proposalAcceptance: "O aceite desta proposta se dará mediante assinatura do contrato de prestação de serviços e o pagamento do valor de entrada estipulado.",
};

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [companyName, setCompanyName] = useState<string>(() => getItemFromStorage('company_name', 'Minha Empresa de Regularização'));
  const [companyCnpj, setCompanyCnpj] = useState<string>(() => getItemFromStorage('company_cnpj', '00.000.000/0001-00'));
  const [companyAddress, setCompanyAddress] = useState<string>(() => getItemFromStorage('company_address', 'Rua Exemplo, 123, Cidade, Estado'));
  const [companyPhone, setCompanyPhone] = useState<string>(() => getItemFromStorage('company_phone', '(11) 99999-9999'));
  const [companyEmail, setCompanyEmail] = useState<string>(() => getItemFromStorage('company_email', 'contato@empresa.com'));
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => getItemFromStorage('gemini_api_key', ''));
  const [openAIApiKey, setOpenAIApiKey] = useState<string>(() => getItemFromStorage('openai_api_key', ''));
  const [n8nClientWebhook, setN8nClientWebhook] = useState<string>(() => getItemFromStorage('n8n_client_webhook', ''));
  const [n8nProcessWebhook, setN8nProcessWebhook] = useState<string>(() => getItemFromStorage('n8n_process_webhook', ''));
  const [monthlyGoal, setMonthlyGoal] = useState<number>(() => getItemFromStorage('monthly_goal', 0));
  const [activeMenuColor, setActiveMenuColor] = useState<string>(() => getItemFromStorage('active_menu_color', '#10b981'));
  const [companyLogo, setCompanyLogo] = useState<string | null>(() => getItemFromStorage('company_logo', null));
  
  const [proposalCover, setProposalCover] = useState<ProposalCover | null>(() => {
    const storedCover = getItemFromStorage('proposal_cover', null);
    if (typeof storedCover === 'string') {
      // Handle legacy format (was just a base64 string for an image)
      return { data: storedCover, type: 'image' };
    }
    if (storedCover && typeof storedCover === 'object' && storedCover.data && storedCover.type) {
      // Handle new object format
      return storedCover;
    }
    return null;
  });
  
  const [fixedCostItems, setFixedCostItems] = useState<FixedCostItem[]>(() => {
    const storedItems = getItemFromStorage('fixed_cost_items', []);
    if (Array.isArray(storedItems) && storedItems.length > 0) return storedItems;
    return [
      { id: 'fc1', description: 'Aluguel do escritório', value: 3000 },
      { id: 'fc2', description: 'Salários e encargos', value: 5000 },
      { id: 'fc3', description: 'Contas (água, luz, internet)', value: 800 },
      { id: 'fc4', description: 'Outros (impostos, seguros)', value: 1200 },
    ];
  });
  
  const [proposalTemplate, setProposalTemplate] = useState<ProposalTemplate>(() => getItemFromStorage('proposal_template', defaultProposalTemplate));

  const [monthlyWorkHours, setMonthlyWorkHours] = useState<number>(() => getItemFromStorage('monthly_work_hours', 160));
  
  const totalMonthlyFixedCosts = useMemo(() =>
    fixedCostItems.reduce((acc, item) => acc + (Number(item.value) || 0), 0),
    [fixedCostItems]
  );
  
  useEffect(() => { localStorage.setItem('company_name', companyName); }, [companyName]);
  useEffect(() => { localStorage.setItem('company_cnpj', companyCnpj); }, [companyCnpj]);
  useEffect(() => { localStorage.setItem('company_address', companyAddress); }, [companyAddress]);
  useEffect(() => { localStorage.setItem('company_phone', companyPhone); }, [companyPhone]);
  useEffect(() => { localStorage.setItem('company_email', companyEmail); }, [companyEmail]);
  useEffect(() => { localStorage.setItem('gemini_api_key', geminiApiKey); }, [geminiApiKey]);
  useEffect(() => { localStorage.setItem('openai_api_key', openAIApiKey); }, [openAIApiKey]);
  useEffect(() => { localStorage.setItem('n8n_client_webhook', n8nClientWebhook); }, [n8nClientWebhook]);
  useEffect(() => { localStorage.setItem('n8n_process_webhook', n8nProcessWebhook); }, [n8nProcessWebhook]);
  useEffect(() => { localStorage.setItem('monthly_goal', String(monthlyGoal)); }, [monthlyGoal]);

  useEffect(() => {
    localStorage.setItem('fixed_cost_items', JSON.stringify(fixedCostItems));
  }, [fixedCostItems]);

  useEffect(() => {
    localStorage.setItem('proposal_template', JSON.stringify(proposalTemplate));
  }, [proposalTemplate]);


  useEffect(() => {
    localStorage.setItem('monthly_work_hours', String(monthlyWorkHours));
  }, [monthlyWorkHours]);

  useEffect(() => {
    const colors = getDerivedColors(activeMenuColor);
    localStorage.setItem('active_menu_color', colors.primary);

    const root = document.documentElement;
    root.style.setProperty('--active-menu-color', colors.primary);
    root.style.setProperty('--color-primary', colors.primary);
    root.style.setProperty('--color-primary-hover', colors.primaryHover);
    root.style.setProperty('--color-primary-text', colors.primaryText);
    root.style.setProperty('--color-primary-light-bg', colors.primaryLightBg);
  }, [activeMenuColor]);

  useEffect(() => {
    if (companyLogo) {
        localStorage.setItem('company_logo', companyLogo);
    } else {
        localStorage.removeItem('company_logo');
    }
  }, [companyLogo]);

  useEffect(() => {
    if (proposalCover) {
        localStorage.setItem('proposal_cover', JSON.stringify(proposalCover));
    } else {
        localStorage.removeItem('proposal_cover');
    }
  }, [proposalCover]);


  const value = useMemo(() => ({ 
    companyName, setCompanyName,
    companyCnpj, setCompanyCnpj,
    companyAddress, setCompanyAddress,
    companyPhone, setCompanyPhone,
    companyEmail, setCompanyEmail,
    geminiApiKey, setGeminiApiKey,
    openAIApiKey, setOpenAIApiKey,
    n8nClientWebhook, setN8nClientWebhook,
    n8nProcessWebhook, setN8nProcessWebhook,
    monthlyGoal, setMonthlyGoal,
    activeMenuColor, setActiveMenuColor,
    companyLogo, setCompanyLogo,
    proposalCover, setProposalCover,
    fixedCostItems, setFixedCostItems,
    totalMonthlyFixedCosts,
    monthlyWorkHours, setMonthlyWorkHours,
    proposalTemplate, setProposalTemplate,
  }), [
      companyName, companyCnpj, companyAddress, companyPhone, companyEmail,
      geminiApiKey, openAIApiKey, n8nClientWebhook, n8nProcessWebhook, 
      monthlyGoal, activeMenuColor, companyLogo, proposalCover, fixedCostItems, 
      totalMonthlyFixedCosts, monthlyWorkHours, proposalTemplate
  ]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = (): SettingsContextType => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
