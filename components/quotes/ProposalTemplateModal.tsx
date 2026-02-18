
import React, { useState, useEffect, useRef } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { useSettings, ProposalCover } from '../../hooks/useSettings';
import { ProposalTemplate } from '../../types';
import Icon from '../ui/Icon';

interface ProposalTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TextareaField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void; rows?: number; helperText?: string }> = ({ label, value, onChange, rows = 4, helperText }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{label}</label>
        <textarea
            value={value}
            onChange={onChange}
            rows={rows}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        />
        {helperText && <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">{helperText}</p>}
    </div>
);

const ProposalTemplateModal: React.FC<ProposalTemplateModalProps> = ({ isOpen, onClose }) => {
    const { proposalTemplate, setProposalTemplate, proposalCover, setProposalCover } = useSettings();
    const [localTemplate, setLocalTemplate] = useState<ProposalTemplate>(proposalTemplate);
    const [localProposalCover, setLocalProposalCover] = useState<ProposalCover | null>(proposalCover);
    const coverFileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (isOpen) {
            setLocalTemplate(proposalTemplate);
            setLocalProposalCover(proposalCover);
        }
    }, [isOpen, proposalTemplate, proposalCover]);

    const handleChange = (field: keyof ProposalTemplate, value: string) => {
        setLocalTemplate(prev => ({ ...prev, [field]: value }));
    };
    
    const handleCoverChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result as string;
            const type = file.type.startsWith('image') ? 'image' : 'pdf';
            setLocalProposalCover({ data: result, type });
          };
          reader.readAsDataURL(file);
        }
    };

    const handleRemoveCover = () => {
        setLocalProposalCover(null);
        if(coverFileInputRef.current) {
            coverFileInputRef.current.value = "";
        }
    };

    const handleSave = () => {
        setProposalTemplate(localTemplate);
        setProposalCover(localProposalCover);
        onClose();
    };

    const sections: { key: keyof ProposalTemplate; label: string; rows?: number; helperText?: string }[] = [
        { key: 'itemsNotIncluded', label: '1. Itens Não Inclusos' },
        { key: 'contractorObligations', label: '2. Obrigações da Contratada' },
        { key: 'paymentConditions', label: '3. Condições de Pagamento (texto padrão)' },
        { key: 'teamMobilization', label: '4. Mobilização da Equipe' },
        { key: 'warranty', label: '5. Garantia' },
        { key: 'termAndAdjustment', label: '6. Prazo e Reajuste de Valores' },
        { key: 'confidentiality', label: '7. Confidencialidade' },
        { key: 'proposalValidity', label: '8. Validade da Proposta' },
        { key: 'proposalAcceptance', label: '9. Aceite da Proposta' },
    ];

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Configurar Modelo da Proposta Comercial">
            <div className="space-y-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Ajuste os textos padrão e anexe a capa que serão usados em todas as propostas.
                </p>
                <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2">
                    {/* Cover Section */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Capa da Proposta</label>
                         <div className="flex items-center gap-4">
                            <div className="w-24 h-32 flex-shrink-0 bg-gray-100 dark:bg-gray-700 rounded-md flex items-center justify-center border border-gray-300 dark:border-gray-600">
                                {localProposalCover?.type === 'image' && (
                                    <img src={localProposalCover.data} alt="Preview da Capa" className="max-h-full max-w-full object-contain" />
                                )}
                                {localProposalCover?.type === 'pdf' && (
                                    <div className="text-center p-2">
                                        <Icon name="file-text" className="w-10 h-10 text-red-500 mx-auto" />
                                        <span className="text-xs mt-2 block text-gray-500 dark:text-gray-400">PDF Anexado</span>
                                    </div>
                                )}
                                {!localProposalCover && (
                                    <span className="text-xs text-gray-500 dark:text-gray-400 text-center p-2">Sem capa</span>
                                )}
                            </div>
                            <div className="space-y-2">
                                <Button size="sm" variant="secondary" onClick={() => coverFileInputRef.current?.click()}>Anexar Arquivo</Button>
                                {localProposalCover && <Button size="sm" variant="danger" onClick={handleRemoveCover}>Remover Capa</Button>}
                                <input type="file" ref={coverFileInputRef} onChange={handleCoverChange} className="hidden" accept="image/jpeg,image/png,application/pdf" />
                                <p className="text-xs text-gray-500 dark:text-gray-400">Anexe uma imagem ou PDF.</p>
                            </div>
                        </div>
                    </div>
                    
                    <hr className="border-gray-200 dark:border-gray-700" />
                    
                    {/* Text Sections */}
                    {sections.map(section => (
                        <TextareaField
                            key={section.key}
                            label={section.label}
                            value={localTemplate[section.key]}
                            onChange={(e) => handleChange(section.key, e.target.value)}
                            rows={section.rows}
                            helperText={section.helperText}
                        />
                    ))}
                </div>
                <div className="flex justify-end gap-4 pt-4">
                    <Button type="button" variant="secondary" onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button type="button" onClick={handleSave}>
                        Salvar Modelo
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

export default ProposalTemplateModal;
