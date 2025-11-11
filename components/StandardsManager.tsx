import React, { useState, useMemo } from 'react';
import { Standard, ChecklistItem, AreaType, allChecklistItems } from '../types';
import { ImageGenerator } from './ImageGenerator';
import { SparklesIcon } from './Icons';
import { NotificationType } from '../App';

interface StandardsManagerProps {
  standards: Standard[];
  onUpdateStandardImage: (standardId: number, imageUrl: string) => void;
  workshopChecklist: ChecklistItem[];
  officeChecklist: ChecklistItem[];
  showNotification: (message: string, type: NotificationType) => void;
}

export const StandardsManager: React.FC<StandardsManagerProps> = ({ standards, onUpdateStandardImage, workshopChecklist, officeChecklist, showNotification }) => {
  const [selectedStandard, setSelectedStandard] = useState<Standard | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<AreaType>('Taller');

  const activeChecklist = useMemo(() => {
    return activeTemplate === 'Taller' ? workshopChecklist : officeChecklist;
  }, [activeTemplate, workshopChecklist, officeChecklist]);
  
  const activeChecklistItemIds = useMemo(() => new Set(activeChecklist.map(i => i.id)), [activeChecklist]);
  const filteredStandards = useMemo(() => standards.filter(s => activeChecklistItemIds.has(s.checklistItemId)), [standards, activeChecklistItemIds]);

  const handleImageGenerated = (imageUrl: string) => {
    if (selectedStandard) {
      onUpdateStandardImage(selectedStandard.id, imageUrl);
      setSelectedStandard(null);
    }
  };

  const TabButton: React.FC<{label: string, type: AreaType}> = ({ label, type }) => {
    const isActive = activeTemplate === type;
    return (
       <button
        onClick={() => setActiveTemplate(type)}
        className={`px-4 py-2 text-sm font-semibold rounded-t-lg focus:outline-none transition-colors duration-200 ${
          isActive
            ? 'border-b-2 border-brand-primary text-brand-primary bg-white'
            : 'text-neutral-dark hover:text-brand-primary'
        }`}
      >
        {label}
      </button>
    )
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-neutral-darkest">Estándares 5S (Seiketsu)</h1>
      <p className="text-neutral-dark max-w-3xl">
        Esta sección define el "estado ideal" para cada ítem de la lista de verificación 5S. Los estándares visuales claros son clave para la consistencia y la disciplina. Utilice el Generador de Imágenes IA para crear ejemplos visuales para sus estándares.
      </p>

       <div className="border-b-2 border-neutral-medium -mb-8">
        <TabButton label="Estándares de Taller" type="Taller" />
        <TabButton label="Estándares de Oficina" type="Oficina" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
        {filteredStandards.map(standard => {
          const checklistItem = allChecklistItems.find(ci => ci.id === standard.checklistItemId);
          return (
            <div key={standard.id} className="bg-white rounded-xl shadow-md p-6 flex flex-col justify-between border border-neutral-medium hover:shadow-lg transition-shadow">
              <div>
                <span className="text-xs font-semibold uppercase text-brand-primary bg-brand-light px-2 py-1 rounded-full">{checklistItem?.category}</span>
                <h3 className="font-semibold text-lg my-2 text-neutral-darkest">{checklistItem?.text}</h3>
                {standard.idealImageUrl ? (
                    <img src={standard.idealImageUrl} alt={`Estado ideal para ${checklistItem?.text}`} className="w-full h-48 object-cover rounded-lg my-2" />
                ) : (
                    <div className="w-full h-48 bg-neutral-light rounded-lg my-2 flex items-center justify-center text-center p-4">
                        <p className="text-neutral-dark">No hay estándar visual establecido.</p>
                    </div>
                )}
                <p className="text-sm text-neutral-dark">{standard.description}</p>
              </div>
              <button
                onClick={() => setSelectedStandard(standard)}
                className="mt-4 w-full flex items-center justify-center gap-2 bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg hover:bg-brand-dark transition-colors duration-300"
              >
                <SparklesIcon className="w-5 h-5"/>
                Generar Estándar Visual
              </button>
            </div>
          );
        })}
      </div>
      
      {selectedStandard && (
        <ImageGenerator
          standard={selectedStandard}
          onClose={() => setSelectedStandard(null)}
          onImageGenerated={handleImageGenerated}
          allChecklistItems={allChecklistItems}
          showNotification={showNotification}
        />
      )}
    </div>
  );
};