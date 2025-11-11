import React, { useState, useMemo, useEffect } from 'react';
import { Area, VisualAudit, VisualAuditStatus, VisualEvidence, FiveSCategory } from '../types';
import { ArrowUturnLeftIcon, CameraIcon, CheckCircleIcon, StarIcon as StarSolid, VideoCameraIcon, XCircleIcon } from './Icons';
import { StarIcon as StarOutline } from '@heroicons/react/24/outline'; // Assuming you can add this icon
import { NotificationType } from '../App';
import { EmptyState } from './common';

// A simple StarIcon fallback if heroicons is not available.
const StarOutlineIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
    </svg>
);


interface VisualAuditModuleProps {
  areas: Area[];
  visualAudits: VisualAudit[];
  onSave: (audit: VisualAudit) => void;
  showNotification: (message: string, type: NotificationType) => void;
}

type Mode = 'list' | 'form' | 'review';

type EvidenceData = {
    file: File | null;
    previewUrl: string;
    notes: string;
    fileName: string;
    fileType: 'image' | 'video';
};

type ReviewData = Record<string, { comments: string; score: number }>;

const StatusBadge: React.FC<{ status: VisualAuditStatus }> = ({ status }) => {
    const colorClasses = {
        'Borrador': 'bg-neutral-medium text-neutral-darkest',
        'Pendiente de Revisión': 'bg-warning/20 text-yellow-800 border border-warning',
        'Aprobado': 'bg-success/20 text-green-800 border border-success',
        'Requiere Cambios': 'bg-danger/20 text-red-800 border border-danger',
    };
    return (
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClasses[status]}`}>
            {status}
        </span>
    );
};

const StarRating: React.FC<{ count: number; value: number; onChange: (value: number) => void }> = ({ count, value, onChange }) => {
    return (
        <div className="flex items-center">
            {[...Array(count)].map((_, i) => {
                const ratingValue = i + 1;
                return (
                    <label key={i} className="cursor-pointer">
                        <input type="radio" name="rating" value={ratingValue} onClick={() => onChange(ratingValue)} className="hidden" />
                        {ratingValue <= value ? 
                           <StarSolid className="w-6 h-6 text-yellow-400" /> :
                           <StarOutlineIcon className="w-6 h-6 text-yellow-400" />
                        }
                    </label>
                );
            })}
        </div>
    );
};

export const VisualAuditModule: React.FC<VisualAuditModuleProps> = ({ areas, visualAudits, onSave, showNotification }) => {
  const [mode, setMode] = useState<Mode>('list');
  const [currentAudit, setCurrentAudit] = useState<VisualAudit | null>(null);
  const [formState, setFormState] = useState<Partial<VisualAudit>>({});
  const [evidenceState, setEvidenceState] = useState<Record<string, EvidenceData>>({});
  const [reviewData, setReviewData] = useState<ReviewData>({});

  const areaMap = useMemo(() => new Map(areas.map(a => [a.id, a.name])), [areas]);
  const categories = Object.values(FiveSCategory);

  useEffect(() => {
    const urls = Object.values(evidenceState).map(e => e.previewUrl).filter(url => url.startsWith('blob:'));
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [evidenceState]);

  const handleNewAudit = () => {
    const newId = `va-${Date.now()}`;
    const initialAreaId = areas[0]?.id || 0;
    const newAudit = {
      id: newId,
      areaId: initialAreaId,
      date: new Date().toISOString(),
      auditor: '',
      status: 'Borrador' as VisualAuditStatus,
      evidence: [],
    };
    setCurrentAudit(newAudit);
    setFormState({ id: newId, status: 'Borrador', date: new Date().toISOString(), areaId: initialAreaId });
    setEvidenceState({});
    setMode('form');
  };

  const handleReviewAudit = (audit: VisualAudit) => {
    setCurrentAudit(audit);
    const initialReviewData: ReviewData = {};
    audit.evidence.forEach(ev => {
        initialReviewData[ev.id] = {
            comments: ev.auditorComments || '',
            score: ev.score || 0
        };
    });
    setReviewData(initialReviewData);
    setMode('review');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, category: FiveSCategory) => {
    const file = e.target.files?.[0];
    if (file) {
      const previewUrl = URL.createObjectURL(file);
      setEvidenceState(prev => ({
        ...prev,
        [category]: {
          file,
          previewUrl,
          notes: prev[category]?.notes || '',
          fileName: file.name,
          fileType: file.type.startsWith('image') ? 'image' : 'video'
        }
      }));
    }
  };

  // FIX: Rewrote `handleNotesChange` to be type-safe, preventing runtime errors and fixing type inference issues.
  const handleNotesChange = (category: FiveSCategory, notes: string) => {
    setEvidenceState(prev => {
        const currentData = prev[category];
        // Construct the new data object.
        // Start with defaults to ensure all properties are present.
        const newData: EvidenceData = {
            file: null,
            previewUrl: '',
            fileName: '',
            fileType: 'image',
            // Spread existing data to carry over file info.
            ...(currentData || {}),
            // Finally, set the new notes value.
            notes: notes,
        };
        return { ...prev, [category]: newData };
    });
  };

  const handleSubmitForReview = () => {
    if (!formState.areaId || !formState.auditor) {
        showNotification("Por favor, seleccione un área e ingrese el nombre del responsable.", 'error');
        return;
    }

    const evidence: VisualEvidence[] = Object.entries(evidenceState)
        .filter(([, data]) => data.file)
        .map(([category, data]) => ({
            id: `ve-${Date.now()}-${category}`,
            category: category as FiveSCategory,
            fileUrl: data.previewUrl,
            fileName: data.fileName,
            fileType: data.fileType,
            userNotes: data.notes,
        }));
    
    if (evidence.length === 0) {
        showNotification("Por favor, suba al menos una pieza de evidencia.", 'error');
        return;
    }

    const finalAudit: VisualAudit = {
        id: formState.id!,
        areaId: formState.areaId,
        auditor: formState.auditor,
        date: formState.date!,
        status: 'Pendiente de Revisión',
        evidence,
    };
    onSave(finalAudit);
    setMode('list');
  };
  
  const handleUpdateReview = (newStatus: 'Aprobado' | 'Requiere Cambios') => {
    if (currentAudit) {
        const updatedEvidence = currentAudit.evidence.map(ev => ({
            ...ev,
            auditorComments: reviewData[ev.id]?.comments || ev.auditorComments,
            score: reviewData[ev.id]?.score || ev.score,
        }));
        const updatedAudit = { ...currentAudit, status: newStatus, evidence: updatedEvidence };
        onSave(updatedAudit);
        setMode('list');
    }
  };

  if (mode === 'form' && currentAudit) {
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <button onClick={() => setMode('list')} className="text-brand-primary hover:underline flex items-center gap-1"><ArrowUturnLeftIcon className="w-5 h-5" /> Volver</button>
                <h1 className="text-3xl font-bold text-neutral-darkest">Registrar Evidencia Visual</h1>
            </div>
             <div className="bg-white p-6 rounded-lg shadow-md border">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <select value={formState.areaId} onChange={e => setFormState(s => ({...s, areaId: Number(e.target.value)}))} className="w-full p-2 border rounded-md">
                        {areas.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                    </select>
                    <input type="text" placeholder="Nombre del responsable" value={formState.auditor || ''} onChange={e => setFormState(s => ({...s, auditor: e.target.value}))} className="w-full p-2 border rounded-md" />
                </div>
            </div>
            {categories.map(cat => (
                <div key={cat} className="bg-white p-4 rounded-lg shadow-sm border">
                    <h3 className="text-lg font-semibold mb-2">{cat}</h3>
                    <div className="grid md:grid-cols-2 gap-4 items-start">
                        <div className="flex flex-col items-center">
                             <label className="w-full flex flex-col items-center px-4 py-6 bg-white text-brand-primary rounded-lg shadow-sm tracking-wide uppercase border border-dashed border-neutral-medium cursor-pointer hover:bg-brand-light hover:border-brand-primary">
                                <CameraIcon className="w-8 h-8" />
                                <span className="mt-2 text-base leading-normal">{evidenceState[cat]?.fileName ? 'Cambiar archivo' : 'Seleccionar archivo'}</span>
                                <input type='file' className="hidden" accept="image/*,video/*" onChange={(e) => handleFileChange(e, cat)}/>
                            </label>
                            {evidenceState[cat]?.fileName && <p className="text-xs mt-2 text-neutral-dark self-start">Archivo: {evidenceState[cat].fileName}</p>}
                        </div>
                        <div className="space-y-2">
                             {evidenceState[cat]?.previewUrl && evidenceState[cat].fileType === 'image' && <img src={evidenceState[cat].previewUrl} className="rounded-md max-h-40" alt="Previsualización"/>}
                             {evidenceState[cat]?.previewUrl && evidenceState[cat].fileType === 'video' && <video src={evidenceState[cat].previewUrl} controls className="rounded-md max-h-40" />}
                            <textarea placeholder="Notas sobre la evidencia..." className="w-full p-2 border rounded-md h-24" value={evidenceState[cat]?.notes || ''} onChange={e => handleNotesChange(cat, e.target.value)} />
                        </div>
                    </div>
                </div>
            ))}
            <div className="flex justify-end">
                <button onClick={handleSubmitForReview} className="bg-brand-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-brand-secondary">Enviar a Revisión</button>
            </div>
        </div>
    );
  }
  
  if (mode === 'review' && currentAudit) {
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                 <button onClick={() => setMode('list')} className="text-brand-primary hover:underline flex items-center gap-1"><ArrowUturnLeftIcon className="w-5 h-5" /> Volver</button>
                 <h1 className="text-3xl font-bold text-neutral-darkest">Revisar Auditoría Visual</h1>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-md border text-sm">
                <p><strong>Área:</strong> {areaMap.get(currentAudit.areaId)}</p>
                <p><strong>Responsable:</strong> {currentAudit.auditor}</p>
                <p><strong>Fecha:</strong> {new Date(currentAudit.date).toLocaleString('es-ES')}</p>
                <p><strong>Estado:</strong> <StatusBadge status={currentAudit.status} /></p>
            </div>

            {currentAudit.evidence.map(ev => (
                <div key={ev.id} className="bg-white p-4 rounded-lg shadow-sm border">
                    <h3 className="text-lg font-semibold mb-2">{ev.category}</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div>
                             {ev.fileType === 'image' && <img src={ev.fileUrl} className="rounded-md w-full" alt={`Evidencia para ${ev.category}`} />}
                             {ev.fileType === 'video' && <video src={ev.fileUrl} controls className="rounded-md w-full" />}
                        </div>
                        <div className="space-y-3">
                            <div><p className="font-semibold text-sm">Notas del usuario:</p><p className="p-2 bg-neutral-light rounded-md text-sm">{ev.userNotes || 'Sin notas.'}</p></div>
                            <div>
                                <label className="font-semibold text-sm">Comentarios del auditor:</label>
                                <textarea 
                                    placeholder="Añadir comentarios..." 
                                    className="w-full p-2 border rounded-md" 
                                    value={reviewData[ev.id]?.comments || ''}
                                    onChange={(e) => setReviewData(prev => ({...prev, [ev.id]: {...prev[ev.id], comments: e.target.value}}))}
                                />
                            </div>
                            <div>
                                <label className="font-semibold text-sm">Puntuación:</label>
                                <StarRating 
                                    count={5}
                                    value={reviewData[ev.id]?.score || 0}
                                    onChange={(val) => setReviewData(prev => ({...prev, [ev.id]: {...prev[ev.id], score: val}}))}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            ))}
             <div className="flex justify-end gap-4">
                <button onClick={() => handleUpdateReview('Requiere Cambios')} className="bg-danger text-white font-bold py-2 px-6 rounded-lg hover:bg-red-700 flex items-center gap-2"><XCircleIcon className="w-5 h-5" /> Solicitar Cambios</button>
                <button onClick={() => handleUpdateReview('Aprobado')} className="bg-success text-white font-bold py-2 px-6 rounded-lg hover:bg-green-600 flex items-center gap-2"><CheckCircleIcon className="w-5 h-5"/> Aprobar</button>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-neutral-darkest">Auditorías Visuales</h1>
        <button onClick={handleNewAudit} className="bg-brand-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-brand-secondary">
          + Nueva Auditoría Visual
        </button>
      </div>
      {visualAudits.length === 0 ? (
         <EmptyState
            title="Sin Auditorías Visuales"
            message="No se han registrado auditorías visuales. Comience a capturar evidencia para realizar un seguimiento del progreso visual."
            buttonText="Registrar Nueva Evidencia"
            onButtonClick={handleNewAudit}
        />
      ) : (
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b-2 border-neutral-medium">
              <tr>
                <th className="p-4 text-sm font-semibold text-neutral-dark uppercase">Fecha</th>
                <th className="p-4 text-sm font-semibold text-neutral-dark uppercase">Área</th>
                <th className="p-4 text-sm font-semibold text-neutral-dark uppercase">Auditor</th>
                <th className="p-4 text-sm font-semibold text-neutral-dark uppercase">Estado</th>
              </tr>
            </thead>
            <tbody>
              {visualAudits.map(audit => (
                <tr key={audit.id} className="border-b border-neutral-light hover:bg-neutral-light cursor-pointer" onClick={() => handleReviewAudit(audit)}>
                  <td className="p-4">{new Date(audit.date).toLocaleDateString('es-ES')}</td>
                  <td className="p-4">{areaMap.get(audit.areaId) || 'Desconocida'}</td>
                  <td className="p-4">{audit.auditor}</td>
                  <td className="p-4"><StatusBadge status={audit.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );
};