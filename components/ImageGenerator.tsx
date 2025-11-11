import React, { useState, useEffect } from 'react';
import { Standard, ChecklistItem } from '../types';
import { generateImage } from '../services/geminiService';
import { XMarkIcon } from './Icons';
import { NotificationType } from '../App';

interface ImageGeneratorProps {
  standard: Standard;
  onClose: () => void;
  onImageGenerated: (imageUrl: string) => void;
  allChecklistItems: ChecklistItem[];
  showNotification: (message: string, type: NotificationType) => void;
}

type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3" | "3:4";

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({ standard, onClose, onImageGenerated, allChecklistItems, showNotification }) => {
  const checklistItem = allChecklistItems.find(ci => ci.id === standard.checklistItemId);
  
  // IDs >= 101 are for office, based on types.ts
  const isOfficeStandard = standard.checklistItemId >= 101; 
  const environment = isOfficeStandard 
    ? "un espacio de oficina moderno y bien organizado" 
    : "un espacio de trabajo industrial perfectamente organizado";

  const initialPrompt = `Una imagen fotorrealista de ${environment} que ejemplifica el principio 5S: "${checklistItem?.text}". El área debe estar limpia, bien iluminada y todos los elementos deben estar en sus lugares designados y claramente etiquetados.`;
  
  const [prompt, setPrompt] = useState(initialPrompt);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const imageUrl = await generateImage(prompt, aspectRatio);
      onImageGenerated(imageUrl);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Ocurrió un error desconocido.";
      showNotification(errorMessage, 'error');
      console.error("Fallo en la generación de imagen:", err);
    } finally {
      setIsLoading(false);
    }
  };
  
  const aspectRatios: AspectRatio[] = ["1:1", "16:9", "9:16", "4:3", "3:4"];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="image-generator-title">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-6 border-b border-neutral-medium">
          <h2 id="image-generator-title" className="text-2xl font-bold text-neutral-darkest">Generar Estándar Visual</h2>
          <button onClick={onClose} className="text-neutral-dark hover:text-danger p-1 rounded-full" aria-label="Cerrar modal">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-4 overflow-y-auto">
          <div>
            <label htmlFor="prompt" className="block text-sm font-medium text-neutral-dark mb-1">Prompt</label>
            <textarea
              id="prompt"
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full p-2 border border-neutral-medium rounded-md focus:ring-2 focus:ring-brand-primary"
            />
            <p className="text-xs text-neutral-dark mt-1">
              Describe el estándar visual ideal para: <span className="font-semibold">"{checklistItem?.text}"</span>
            </p>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-neutral-dark mb-2">Relación de Aspecto</label>
            <div className="flex flex-wrap gap-2">
              {aspectRatios.map(ar => (
                <button
                  key={ar}
                  onClick={() => setAspectRatio(ar)}
                  className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors ${aspectRatio === ar ? 'bg-brand-primary text-white' : 'bg-neutral-light hover:bg-neutral-medium'}`}
                >
                  {ar}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="p-6 border-t border-neutral-medium mt-auto">
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full bg-success text-white font-bold py-3 px-6 rounded-lg hover:bg-green-600 transition-colors duration-300 disabled:bg-neutral-medium disabled:cursor-wait flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generando...
              </>
            ) : (
              'Generar Imagen'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};