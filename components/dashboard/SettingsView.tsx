
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Card from '../ui/Card';
import ThemeToggle from '../ui/ThemeToggle';
import { useSettings } from '../../hooks/useSettings';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Icon from '../ui/Icon';
import { FixedCostItem } from '../../types';

const SettingsView: React.FC = () => {
  const { 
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
    fixedCostItems, setFixedCostItems,
    monthlyWorkHours, setMonthlyWorkHours
  } = useSettings();

  const [localCompanyName, setLocalCompanyName] = useState(companyName);
  const [localCompanyCnpj, setLocalCompanyCnpj] = useState(companyCnpj);
  const [localCompanyAddress, setLocalCompanyAddress] = useState(companyAddress);
  const [localCompanyPhone, setLocalCompanyPhone] = useState(companyPhone);
  const [localCompanyEmail, setLocalCompanyEmail] = useState(companyEmail);
  const [localGeminiKey, setLocalGeminiKey] = useState(geminiApiKey);
  const [localOpenAIKey, setLocalOpenAIKey] = useState(openAIApiKey);
  const [localClientWebhook, setLocalClientWebhook] = useState(n8nClientWebhook);
  const [localProcessWebhook, setLocalProcessWebhook] = useState(n8nProcessWebhook);
  const [localMonthlyGoal, setLocalMonthlyGoal] = useState(monthlyGoal);
  const [localActiveMenuColor, setLocalActiveMenuColor] = useState(activeMenuColor);
  const [localCompanyLogo, setLocalCompanyLogo] = useState(companyLogo);
  const [localFixedCostItems, setLocalFixedCostItems] = useState<FixedCostItem[]>(fixedCostItems);
  const [localWorkHours, setLocalWorkHours] = useState(monthlyWorkHours);
  const [showSuccess, setShowSuccess] = useState(false);
  const logoFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
      setLocalCompanyName(companyName);
      setLocalCompanyCnpj(companyCnpj);
      setLocalCompanyAddress(companyAddress);
      setLocalCompanyPhone(companyPhone);
      setLocalCompanyEmail(companyEmail);
      setLocalGeminiKey(geminiApiKey);
      setLocalOpenAIKey(openAIApiKey);
      setLocalClientWebhook(n8nClientWebhook);
      setLocalProcessWebhook(n8nProcessWebhook);
      setLocalMonthlyGoal(monthlyGoal);
      setLocalActiveMenuColor(activeMenuColor);
      setLocalCompanyLogo(companyLogo);
      setLocalFixedCostItems(fixedCostItems);
      setLocalWorkHours(monthlyWorkHours);
  }, [
      companyName, companyCnpj, companyAddress, companyPhone, companyEmail,
      geminiApiKey, openAIApiKey, n8nClientWebhook, n8nProcessWebhook, 
      monthlyGoal, activeMenuColor, companyLogo, fixedCostItems, monthlyWorkHours
  ]);

  const handleSave = () => {
    setCompanyName(localCompanyName);
    setCompanyCnpj(localCompanyCnpj);
    setCompanyAddress(localCompanyAddress);
    setCompanyPhone(localCompanyPhone);
    setCompanyEmail(localCompanyEmail);
    setGeminiApiKey(localGeminiKey);
    setOpenAIApiKey(localOpenAIKey);
    setN8nClientWebhook(localClientWebhook);
    setN8nProcessWebhook(localProcessWebhook);
    setMonthlyGoal(Number(localMonthlyGoal));
    setActiveMenuColor(localActiveMenuColor);
    setCompanyLogo(localCompanyLogo);
    setFixedCostItems(localFixedCostItems);
    setMonthlyWorkHours(Number(localWorkHours));
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };
  
  const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalCompanyLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLocalCompanyLogo(null);
    if(logoFileInputRef.current) {
        logoFileInputRef.current.value = "";
    }
  }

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


  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Configurações</h2>
      
      <Card title="Aparência">
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Tema da Interface</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Selecione entre o modo claro ou escuro.
              </p>
            </div>
            <ThemeToggle />
          </div>

          <hr className="border-gray-200 dark:border-gray-700" />

          <div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Cor do Menu Ativo</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Personalize a cor de destaque para o item de menu selecionado.
            </p>
            <div className="flex items-center gap-4 mt-3">
                <input 
                    type="color" 
                    id="active-menu-color"
                    value={localActiveMenuColor}
                    onChange={(e) => setLocalActiveMenuColor(e.target.value)}
                    className="w-12 h-10 p-1 bg-transparent border-none rounded-md cursor-pointer"
                    title="Selecione uma cor"
                />
                <div className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm dark:bg-gray-700 dark:border-gray-600">
                  <span style={{ color: localActiveMenuColor }} className="font-mono font-semibold">{localActiveMenuColor.toUpperCase()}</span>
                </div>
            </div>
          </div>
        </div>
      </Card>
      
      <Card title="Dados da Minha Empresa">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input label="Nome da Empresa" id="company-name" value={localCompanyName} onChange={e => setLocalCompanyName(e.target.value)} />
            <Input label="CNPJ" id="company-cnpj" value={localCompanyCnpj} onChange={e => setLocalCompanyCnpj(e.target.value)} />
            <Input label="Endereço Completo" id="company-address" value={localCompanyAddress} onChange={e => setLocalCompanyAddress(e.target.value)} className="md:col-span-2" />
            <Input label="Telefone" id="company-phone" value={localCompanyPhone} onChange={e => setLocalCompanyPhone(e.target.value)} />
            <Input label="E-mail" id="company-email" type="email" value={localCompanyEmail} onChange={e => setLocalCompanyEmail(e.target.value)} />

            <div className="md:col-span-2">
                 <h3 className="text-lg font-medium text-gray-900 dark:text-white">Logo da Empresa</h3>
                 <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Faça o upload do logo que será exibido no menu e em documentos.
                 </p>
                 <div className="flex items-center gap-4 mt-4">
                    <div className="w-20 h-20 flex-shrink-0 bg-gray-100 dark:bg-gray-700 rounded-md flex items-center justify-center">
                        {localCompanyLogo ? (
                            <img src={localCompanyLogo} alt="Preview do Logo" className="max-h-full max-w-full object-contain" />
                        ) : (
                            <span className="text-xs text-gray-500 dark:text-gray-400 text-center">Sem logo</span>
                        )}
                    </div>
                    <div className="space-y-2">
                        <Button size="sm" variant="secondary" onClick={() => logoFileInputRef.current?.click()}>Alterar Logo</Button>
                        {localCompanyLogo && <Button size="sm" variant="danger" onClick={handleRemoveLogo}>Remover Logo</Button>}
                        <input type="file" ref={logoFileInputRef} onChange={handleLogoChange} className="hidden" accept="image/*" />
                    </div>
                 </div>
            </div>
        </div>
      </Card>


       <Card title="Metas e Objetivos">
         <div className="space-y-4">
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <Icon name="trending-up" className="w-5 h-5 text-primary-500" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Metas Financeiras</h3>
                </div>
                <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                    Defina a meta de faturamento para acompanhamento no dashboard.
                </p>
                <Input 
                    label="Meta de Faturamento Mensal (R$)"
                    id="monthly-goal"
                    type="number"
                    value={localMonthlyGoal}
                    onChange={(e) => setLocalMonthlyGoal(Number(e.target.value))}
                    placeholder="Ex: 120000"
                />
            </div>
         </div>
      </Card>

       <Card title="Configuração de Custos">
         <div className="space-y-8">
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <Icon name="dollar-sign" className="w-5 h-5 text-primary-500" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Custos Fixos Mensais</h3>
                </div>
                <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                    Liste todos os seus gastos fixos. O total será usado para o rateio automático nos orçamentos.
                </p>
                 <div className="space-y-3 mb-4">
                    {localFixedCostItems.map((item, index) => (
                        <div key={item.id} className="flex items-center gap-2">
                            <Input label="" id={`fc_desc_${index}`} value={item.description} onChange={e => handleFixedCostChange(index, 'description', e.target.value)} placeholder="Descrição do Custo Fixo" className="flex-grow"/>
                            <Input label="" id={`fc_val_${index}`} type="number" value={item.value} onChange={e => handleFixedCostChange(index, 'value', parseFloat(e.target.value))} placeholder="Valor" className="w-36" />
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
            
            <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Horas de Trabalho</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Defina a quantidade de horas de trabalho mensais para calcular o custo/hora.
                </p>
                <div className="mt-3 max-w-xs">
                    <Input 
                        label="Horas de Trabalho Mensais"
                        id="monthly-work-hours"
                        type="number"
                        value={localWorkHours}
                        onChange={(e) => setLocalWorkHours(Number(e.target.value))}
                        placeholder="Ex: 160"
                    />
                </div>
            </div>
         </div>
      </Card>

      <Card title="Integrações">
        <div className="space-y-8">
          {/* AI Settings */}
          <div className="space-y-6">
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <Icon name="key" className="w-5 h-5 text-primary-500" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">Gemini AI</h3>
                </div>
                <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                    Insira sua chave de API do Google Gemini.
                </p>
                <Input 
                    label="Chave de API do Gemini"
                    id="gemini-api-key"
                    type="password"
                    value={localGeminiKey}
                    onChange={(e) => setLocalGeminiKey(e.target.value)}
                    placeholder="Cole sua chave de API aqui"
                />
            </div>
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <Icon name="openai" className="w-5 h-5 text-primary-500" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">OpenAI</h3>
                </div>
                <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                    Insira sua chave de API da OpenAI (para modelos GPT).
                </p>
                <Input 
                    label="Chave de API da OpenAI"
                    id="openai-api-key"
                    type="password"
                    value={localOpenAIKey}
                    onChange={(e) => setLocalOpenAIKey(e.target.value)}
                    placeholder="Cole sua chave de API aqui"
                />
            </div>
          </div>
          
          <hr className="border-gray-200 dark:border-gray-700" />

          {/* n8n Settings */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <Icon name="webhook" className="w-5 h-5 text-primary-500" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">n8n Automação</h3>
            </div>
            <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
              Configure os URLs de webhook do n8n para automatizar tarefas.
            </p>
            <div className="space-y-4">
               <Input 
                label="Webhook de Criação de Cliente"
                id="n8n-client-webhook"
                type="url"
                value={localClientWebhook}
                onChange={(e) => setLocalClientWebhook(e.target.value)}
                placeholder="https://seu-n8n.com/webhook/novo-cliente"
              />
               <Input 
                label="Webhook de Atualização de Processo"
                id="n8n-process-webhook"
                type="url"
                value={localProcessWebhook}
                onChange={(e) => setLocalProcessWebhook(e.target.value)}
                placeholder="https://seu-n8n.com/webhook/atualiza-processo"
              />
            </div>
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-4">
            {showSuccess && <p className="text-sm text-green-600 dark:text-green-400">Configurações salvas!</p>}
            <Button onClick={handleSave}>Salvar Alterações</Button>
        </div>
      </Card>
    </div>
  );
};

export default SettingsView;
