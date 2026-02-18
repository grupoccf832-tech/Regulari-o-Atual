
import React, { useEffect, useState } from 'react';
import Card from '../ui/Card';
import { getDashboardData } from '../../services/apiClient';
import { DashboardData, ProcessStatus, Alert } from '../../types';
import Spinner from '../ui/Spinner';
import Icon from '../ui/Icon';
import { useSettings } from '../../hooks/useSettings';

const kpiIcons: { [key: string]: 'dollar-sign' | 'target' | 'bar-chart' | 'file-text' | 'pipeline' | 'clock' | 'alert-triangle' } = {
    monthlyRevenue: 'dollar-sign',
    annualRevenue: 'bar-chart',
    activeContracts: 'file-text',
    salesPipeline: 'pipeline',
    cashFlow: 'dollar-sign',
    overdueProjects: 'alert-triangle',
    averageMargin: 'target',
};


const StatusBadge: React.FC<{ status: ProcessStatus }> = ({ status }) => {
    const colorClasses = {
        [ProcessStatus.PENDING]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
        [ProcessStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
        [ProcessStatus.COMPLETED]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        [ProcessStatus.CANCELED]: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
        [ProcessStatus.OVERDUE]: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
    };
    return <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClasses[status]}`}>{status}</span>;
}

const KPICard: React.FC<{ title: string; value: string; icon: 'dollar-sign' | 'target' | 'file-text' | 'bar-chart' | 'pipeline' | 'clock' | 'alert-triangle'; children?: React.ReactNode }> = ({ title, value, icon, children }) => (
    <Card className="relative">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">{title}</p>
                <p className="mt-1 text-3xl font-semibold text-gray-900 dark:text-white">{value}</p>
            </div>
             <div className="p-2 bg-primary-light-bg rounded-lg">
                <Icon name={icon} className="h-6 w-6 text-primary" />
            </div>
        </div>
        {children && <div className="mt-4">{children}</div>}
    </Card>
);

const ChartCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <Card>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">{title}</h3>
        <div>{children}</div>
    </Card>
);

const getAlertUrgency = (dueDate: string): { color: string; daysRemaining: number } => {
    const due = new Date(dueDate);
    const today = new Date();
    today.setHours(0,0,0,0);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 0) return { color: 'red', daysRemaining: diffDays };
    if (diffDays <= 30) return { color: 'yellow', daysRemaining: diffDays };
    return { color: 'gray', daysRemaining: diffDays };
};

const DashboardHome: React.FC = () => {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);
    const { monthlyGoal } = useSettings();

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const dashboardData = await getDashboardData();
                setData(dashboardData);
            } catch (error) {
                console.error("Failed to fetch dashboard data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading || !data) {
        return <div className="flex justify-center items-center h-full"><Spinner size="lg" /></div>;
    }

    const { kpis, alerts, charts } = data;
    const goalProgress = monthlyGoal > 0 ? (kpis.monthlyRevenue / monthlyGoal) * 100 : 0;

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard Estratégico</h2>
            
            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard title="Faturamento Mensal" value={kpis.monthlyRevenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={kpiIcons.monthlyRevenue}>
                    {monthlyGoal > 0 ? (
                        <div>
                            <div className="flex justify-between text-sm font-medium text-gray-500 dark:text-gray-400">
                                <span>Progresso</span>
                                <span>Meta: {monthlyGoal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mt-1">
                                <div className="bg-primary h-2.5 rounded-full" style={{ width: `${Math.min(goalProgress, 100)}%` }}></div>
                            </div>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                            Defina uma meta na página de <span className="font-semibold">Configurações</span> para ver o progresso.
                        </p>
                    )}
                </KPICard>
                <KPICard title="Receita Anual (Acum.)" value={kpis.annualRevenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={kpiIcons.annualRevenue} />
                <KPICard title="Contratos Ativos" value={String(kpis.activeContracts)} icon={kpiIcons.activeContracts} />
                <KPICard title="Pipeline Comercial" value={kpis.salesPipeline.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={kpiIcons.salesPipeline} />
                <KPICard title="Fluxo de Caixa (Mês)" value={kpis.cashFlow.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} icon={kpiIcons.cashFlow} />
                <KPICard title="Projetos em Atraso" value={String(kpis.overdueProjects)} icon={kpiIcons.overdueProjects} />
                <KPICard title="Margem Média" value={`${kpis.averageMargin}%`} icon={kpiIcons.averageMargin} />
            </div>

            {/* Alerts and Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <Card title="Alertas de Vencimentos">
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                            {alerts.length > 0 ? alerts.map(alert => {
                                const { color, daysRemaining } = getAlertUrgency(alert.dueDate);
                                const urgencyClasses = {
                                    red: 'border-red-500',
                                    yellow: 'border-yellow-500',
                                    gray: 'border-gray-300 dark:border-gray-600'
                                };
                                const textClasses = {
                                    red: 'text-red-500 dark:text-red-400',
                                    yellow: 'text-yellow-500 dark:text-yellow-400',
                                    gray: 'text-gray-500 dark:text-gray-400'
                                };
                                const urgencyText = daysRemaining < 0 ? `Vencido há ${Math.abs(daysRemaining)} dias` : daysRemaining === 0 ? 'Vence hoje' : `Vence em ${daysRemaining} dias`;

                                return (
                                    <div key={alert.id} className={`flex items-start gap-3 p-3 border-l-4 ${urgencyClasses[color]}`}>
                                        <Icon name="alert-triangle" className={`w-5 h-5 mt-1 flex-shrink-0 ${textClasses[color]}`} />
                                        <div>
                                            <p className="font-semibold text-gray-800 dark:text-gray-200">{alert.type}: {alert.clientName}</p>
                                            <p className="text-sm text-gray-600 dark:text-gray-400">{alert.description}</p>
                                            <p className={`text-sm font-bold ${textClasses[color]}`}>{urgencyText}</p>
                                        </div>
                                    </div>
                                )
                            }) : <p className="text-gray-500 dark:text-gray-400">Nenhum alerta no momento.</p>}
                        </div>
                    </Card>
                </div>
                 <div className="lg:col-span-2">
                    <ChartCard title="Receita por Tipo de Serviço">
                        <div className="space-y-3">
                            {charts.revenueByService.map(item => (
                                <div key={item.service}>
                                    <div className="flex justify-between text-sm font-medium text-gray-700 dark:text-gray-300">
                                        <span>{item.service}</span>
                                        <span>{item.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 mt-1">
                                        <div className="bg-primary h-2.5 rounded-full" style={{ width: `${(item.value / Math.max(...charts.revenueByService.map(s => s.value))) * 100}%` }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </ChartCard>
                 </div>
            </div>
        </div>
    );
};

export default DashboardHome;
