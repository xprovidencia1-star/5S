import React, { useState, useMemo, useEffect } from 'react';
import { Audit, AuditItem, Area, FiveSCategory, ChecklistItem } from '../types';
import { ChevronDownIcon } from './Icons';
import { NotificationType } from '../App';

interface AuditFormProps {
  areas: Area[];
  onAddAudit: (audit: Audit) => void;
  workshopChecklist: ChecklistItem[];
  officeChecklist: ChecklistItem[];
  showNotification: (message: string, type: NotificationType) => void;
}

const AuditCategorySection: React.FC<{
    category: FiveSCategory;
    categoryItems: ChecklistItem[];
    auditData: { checklistItemId: number; score: number; notes: string; }[];
    handleScoreChange: (checklistItemId: number, score: number) => void;
    handleNotesChange: (checklistItemId: number, notes: string) => void;
}> = ({ category, categoryItems, auditData, handleScoreChange, handleNotesChange }) => {
    const [isOpen, setIsOpen] = useState(true);

    if (categoryItems.length === 0) return null;

    return (
        <div className="bg-white rounded-lg shadow-sm border border-neutral-medium">
            <button
                className="w-full flex justify-between items-center p-4 bg-neutral-light rounded-t-lg"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
            >
                <h3 className="text-lg font-semibold text-neutral-darkest">{category}</h3>
                <ChevronDownIcon className={`w-6 h-6 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="p-4 space-y-4">
                    {categoryItems.map(checklistItem => {
                        const currentItem = auditData.find(i => i.checklistItemId === checklistItem.id);
                        return (
                            <div key={checklistItem.id} className="p-3 bg-white rounded-md border">
                                <p className="mb-2 text-neutral-darkest">{checklistItem.text}</p>
                                <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 space-y-2 sm:space-y-0">
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm text-neutral-dark">Puntuación:</span>
                                        {[1, 2, 3, 4, 5].map(scoreValue => (
                                            <button
                                                type="button"
                                                key={scoreValue}
                                                onClick={() => handleScoreChange(checklistItem.id, scoreValue)}
                                                className={`w-8 h-8 rounded-full text-sm font-bold transition-all duration-200 ${currentItem?.score === scoreValue ? 'bg-brand-primary text-white scale-110' : 'bg-neutral-medium text-neutral-darkest hover:bg-brand-light'}`}
                                            >
                                                {scoreValue}
                                            </button>
                                        ))}
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Notas opcionales..."
                                        value={currentItem?.notes || ''}
                                        onChange={(e) => handleNotesChange(checklistItem.id, e.target.value)}
                                        className="flex-grow p-2 border border-neutral-medium rounded-md focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export const AuditForm: React.FC<AuditFormProps> = ({ areas, onAddAudit, workshopChecklist, officeChecklist, showNotification }) => {
  const [selectedAreaId, setSelectedAreaId] = useState<number | null>(areas[0]?.id || null);
  const [auditorName, setAuditorName] = useState('');
  
  const selectedArea = useMemo(() => areas.find(a => a.id === selectedAreaId), [areas, selectedAreaId]);
  
  const currentChecklist = useMemo(() => {
    if (!selectedArea) return [];
    return selectedArea.type === 'Taller' ? workshopChecklist : officeChecklist;
  }, [selectedArea, workshopChecklist, officeChecklist]);

  const [auditItems, setAuditItems] = useState<AuditItem[]>([]);
  
  useEffect(() => {
    setAuditItems(currentChecklist.map(item => ({ checklistItemId: item.id, score: 0, notes: '' })));
  }, [currentChecklist]);

  const categories = Object.values(FiveSCategory);

  const handleScoreChange = (checklistItemId: number, score: number) => {
    setAuditItems(prev => prev.map(item => item.checklistItemId === checklistItemId ? { ...item, score } : item));
  };
  
  const handleNotesChange = (checklistItemId: number, notes: string) => {
    setAuditItems(prev => prev.map(item => item.checklistItemId === checklistItemId ? { ...item, notes } : item));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAreaId || !auditorName.trim() || auditItems.some(item => item.score === 0)) {
        showNotification("Por favor, complete todos los campos y puntúe todos los ítems.", 'error');
        return;
    }
    const totalScore = auditItems.reduce((sum, item) => sum + item.score, 0);
    const maxScore = auditItems.length * 5;
    const overallScore = parseFloat(((totalScore / maxScore) * 100).toFixed(1));

    const newAudit: Audit = {
      id: `audit-${Date.now()}`,
      areaId: selectedAreaId,
      date: new Date().toISOString(),
      auditor: auditorName.trim(),
      items: auditItems,
      overallScore: overallScore,
    };

    onAddAudit(newAudit);
    
    // Form is not reset here, because onAddAudit now navigates away.
    // If we wanted to stay on the form, we'd reset here:
    // setSelectedAreaId(areas[0]?.id || null);
    // setAuditorName('');
  };

  const overallProgress = useMemo(() => {
    if (auditItems.length === 0) return 0;
    const scoredItems = auditItems.filter(item => item.score > 0).length;
    return (scoredItems / auditItems.length) * 100;
  }, [auditItems]);

  return (
    <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-neutral-darkest mb-6">Realizar Auditoría 5S</h1>
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md border border-neutral-medium">
                <h2 className="text-xl font-semibold text-neutral-darkest mb-4">Detalles de la Auditoría</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="area" className="block text-sm font-medium text-neutral-dark mb-1">Área</label>
                        <select
                            id="area"
                            value={selectedAreaId ?? ''}
                            onChange={(e) => setSelectedAreaId(Number(e.target.value))}
                            className="w-full p-2 border border-neutral-medium rounded-md focus:ring-2 focus:ring-brand-primary"
                        >
                            <option value="" disabled>Seleccione un área</option>
                            {areas.map(area => (
                                <option key={area.id} value={area.id}>{area.name} ({area.type})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="auditor" className="block text-sm font-medium text-neutral-dark mb-1">Nombre del Auditor</label>
                        <input
                            type="text"
                            id="auditor"
                            value={auditorName}
                            onChange={(e) => setAuditorName(e.target.value)}
                            className="w-full p-2 border border-neutral-medium rounded-md focus:ring-2 focus:ring-brand-primary"
                            placeholder="Ej: Juan Pérez"
                        />
                    </div>
                </div>
            </div>

            {categories.map(category => (
                <AuditCategorySection
                    key={category}
                    category={category}
                    categoryItems={currentChecklist.filter(item => item.category === category)}
                    auditData={auditItems}
                    handleScoreChange={handleScoreChange}
                    handleNotesChange={handleNotesChange}
                />
            ))}
            
            <div className="sticky bottom-0 bg-white/80 backdrop-blur-sm p-4 rounded-lg shadow-lg border border-neutral-medium flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="w-full sm:w-auto flex-grow">
                  <p className="text-sm font-medium text-neutral-dark">Progreso</p>
                  <div className="w-full bg-neutral-medium rounded-full h-2.5">
                    <div className="bg-success h-2.5 rounded-full" style={{ width: `${overallProgress}%` }}></div>
                  </div>
                </div>
                <button
                    type="submit"
                    className="w-full sm:w-auto bg-brand-primary text-white font-bold py-3 px-6 rounded-lg hover:bg-brand-secondary transition-colors duration-300 disabled:bg-neutral-medium disabled:cursor-not-allowed"
                    disabled={!selectedAreaId || !auditorName.trim() || auditItems.length === 0 || auditItems.some(item => item.score === 0)}
                >
                    Enviar Auditoría
                </button>
            </div>
        </form>
    </div>
  );
};