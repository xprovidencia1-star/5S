import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { AuditForm } from './components/AuditForm';
import { StandardsManager } from './components/StandardsManager';
import { VisualAuditModule } from './components/VisualAuditModule';
import { Notification } from './components/common';
import { Audit, Standard, Area, VisualAudit, initialAreas, pristineStandards, initialAudits, initialVisualAudits, workshopChecklistItems, officeChecklistItems } from './types';

export type View = 'dashboard' | 'audit' | 'standards' | 'visual_audit';

export type NotificationType = 'success' | 'error' | 'info';

export interface NotificationState {
  id: number;
  message: string;
  type: NotificationType;
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [audits, setAudits] = useState<Audit[]>(initialAudits);
  const [standards, setStandards] = useState<Standard[]>(pristineStandards);
  const [areas, setAreas] = useState<Area[]>(initialAreas);
  const [visualAudits, setVisualAudits] = useState<VisualAudit[]>(initialVisualAudits);
  const [notification, setNotification] = useState<NotificationState | null>(null);

  const showNotification = useCallback((message: string, type: NotificationType = 'info') => {
    setNotification({ id: Date.now(), message, type });
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  }, []);

  const handleAddAudit = useCallback((newAudit: Audit) => {
    setAudits(prevAudits => [...prevAudits, newAudit].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    showNotification('Auditoría estándar guardada con éxito.', 'success');
    setCurrentView('dashboard');
  }, [showNotification]);
  
  const handleAddOrUpdateVisualAudit = useCallback((audit: VisualAudit) => {
      setVisualAudits(prev => {
          const index = prev.findIndex(a => a.id === audit.id);
          if (index > -1) {
              const newAudits = [...prev];
              newAudits[index] = audit;
              return newAudits;
          }
          return [...prev, audit].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      });
      showNotification('Auditoría visual guardada correctamente.', 'success');
  }, [showNotification]);

  const handleUpdateStandardImage = useCallback((standardId: number, imageUrl: string) => {
    setStandards(prevStandards =>
      prevStandards.map(std =>
        std.id === standardId ? { ...std, idealImageUrl: imageUrl } : std
      )
    );
    showNotification('Estándar visual actualizado con la nueva imagen generada.', 'success');
  }, [showNotification]);

  const handleResetData = useCallback(() => {
    if (window.confirm("¿Está seguro de que desea borrar todos los datos de auditoría? Se eliminarán todas las auditorías estándar y visuales, y los estándares volverán a su estado original.")) {
      setAudits([]);
      setVisualAudits([]);
      setStandards(pristineStandards); // Use pristine standards without demo images
      setAreas(initialAreas); // Areas are considered base config, so we restore them
      setCurrentView('dashboard');
      showNotification("Los datos de la aplicación han sido limpiados.", 'success');
    }
  }, [showNotification]);

  const renderContent = () => {
    switch (currentView) {
      case 'audit':
        return <AuditForm 
                  areas={areas} 
                  onAddAudit={handleAddAudit} 
                  workshopChecklist={workshopChecklistItems}
                  officeChecklist={officeChecklistItems}
                  showNotification={showNotification}
                />;
      case 'standards':
        return <StandardsManager 
                  standards={standards} 
                  onUpdateStandardImage={handleUpdateStandardImage}
                  workshopChecklist={workshopChecklistItems}
                  officeChecklist={officeChecklistItems}
                  showNotification={showNotification}
                />;
      case 'visual_audit':
        return <VisualAuditModule 
                  areas={areas} 
                  visualAudits={visualAudits} 
                  onSave={handleAddOrUpdateVisualAudit}
                  showNotification={showNotification} 
                />;
      case 'dashboard':
      default:
        return <Dashboard audits={audits} areas={areas} conductAudit={() => setCurrentView('audit')} />;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-light text-neutral-darkest font-sans">
      <Header currentView={currentView} setCurrentView={setCurrentView} />
      <main className="p-4 md:p-8">
        {renderContent()}
      </main>
       {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      <footer className="text-center p-4 text-neutral-dark text-sm space-y-2">
        <p>&copy; {new Date().getFullYear()} Soluciones de Gestión 5S ProAudit. Todos los derechos reservados.</p>
        <button 
          onClick={handleResetData}
          className="bg-danger/10 text-danger font-medium py-1 px-3 rounded-md hover:bg-danger hover:text-white transition-colors text-xs"
        >
          Limpiar Datos Suministrados
        </button>
      </footer>
    </div>
  );
};

export default App;