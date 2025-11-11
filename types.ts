export enum FiveSCategory {
  SEIRI = "1S - Seiri (Clasificar)",
  SEITON = "2S - Seiton (Ordenar)",
  SEISO = "3S - Seiso (Limpiar)",
  SEIKETSU = "4S - Seiketsu (Estandarizar)",
  SHITSUKE = "5S - Shitsuke (Mantener)",
}

export interface ChecklistItem {
  id: number;
  text: string;
  category: FiveSCategory;
}

export interface Standard {
  id: number;
  checklistItemId: number;
  description: string;
  idealImageUrl: string | null;
}

export interface AuditItem {
  checklistItemId: number;
  score: number; // e.g., 0-5
  notes: string;
}

export interface Audit {
  id: string;
  areaId: number;
  date: string;
  auditor: string;
  items: AuditItem[];
  overallScore: number;
}

export type AreaType = 'Taller' | 'Oficina';

export interface Area {
  id: number;
  name: string;
  description: string;
  type: AreaType;
}

// --- New Types for Visual Audit ---

export interface VisualEvidence {
  id: string;
  category: FiveSCategory;
  fileUrl: string; 
  fileName: string;
  fileType: 'image' | 'video';
  userNotes: string;
  auditorComments?: string;
  score?: number; // 0-5
}

export type VisualAuditStatus = 'Borrador' | 'Pendiente de Revisión' | 'Aprobado' | 'Requiere Cambios';

export interface VisualAudit {
  id: string;
  areaId: number;
  date: string;
  auditor: string;
  status: VisualAuditStatus;
  evidence: VisualEvidence[];
}


// --- Data ---

export const workshopChecklistItems: ChecklistItem[] = [
  { id: 1, category: FiveSCategory.SEIRI, text: "¿Se han eliminado todos los elementos innecesarios del área de trabajo?" },
  { id: 2, category: FiveSCategory.SEIRI, text: "¿Existe un área designada de 'tarjeta roja' para artículos dudosos?" },
  { id: 3, category: FiveSCategory.SEITON, text: "¿Existe una ubicación designada y etiquetada para cada herramienta y material?" },
  { id: 4, category: FiveSCategory.SEITON, text: "¿Las herramientas y materiales se almacenan lógicamente según la frecuencia de uso?" },
  { id: 5, category: FiveSCategory.SEISO, text: "¿El área de trabajo está limpia, incluyendo suelos, superficies y máquinas?" },
  { id: 6, category: FiveSCategory.SEISO, text: "¿Los suministros de limpieza están disponibles y almacenados correctamente?" },
  { id: 7, category: FiveSCategory.SEIKETSU, text: "¿Están los estándares 5S visuales (marcas en el suelo, paneles de sombras) claros y mantenidos?" },
  { id: 8, category: FiveSCategory.SEIKETSU, text: "¿Están las responsabilidades para mantener los estándares claramente asignadas?" },
  { id: 9, category: FiveSCategory.SHITSUKE, text: "¿Se realizan y documentan auditorías 5S regulares?" },
  { id: 10, category: FiveSCategory.SHITSUKE, text: "¿Hay evidencia de mejora continua en las prácticas 5S del taller?" },
];

export const officeChecklistItems: ChecklistItem[] = [
  { id: 101, category: FiveSCategory.SEIRI, text: "¿Están los escritorios y superficies libres de documentos y objetos innecesarios?" },
  { id: 102, category: FiveSCategory.SEIRI, text: "¿Se han archivado o desechado los documentos y archivos digitales obsoletos?" },
  { id: 103, category: FiveSCategory.SEITON, text: "¿Tienen los archivos digitales y físicos una estructura de carpetas lógica y estandarizada?" },
  { id: 104, category: FiveSCategory.SEITON, text: "¿Están los útiles de oficina (bolígrafos, grapadoras) en un lugar designado y accesible?" },
  { id: 105, category: FiveSCategory.SEISO, text: "¿Están limpios los equipos de oficina (monitores, teclados, teléfonos)?" },
  { id: 106, category: FiveSCategory.SEISO, text: "¿Están las áreas comunes (cocina, sala de reuniones) limpias y ordenadas?" },
  { id: 107, category: FiveSCategory.SEIKETSU, text: "¿Existe una política de 'escritorio limpio' al final del día y se sigue consistentemente?" },
  { id: 108, category: FiveSCategory.SEIKETSU, text: "¿Están las etiquetas y la señalización de la oficina claras y estandarizadas?" },
  { id: 109, category: FiveSCategory.SHITSUKE, text: "¿Se realizan revisiones periódicas del orden en los archivos digitales y físicos?" },
  { id: 110, category: FiveSCategory.SHITSUKE, text: "¿Participa el personal activamente en el mantenimiento de la organización de la oficina?" },
];

export const allChecklistItems = [...workshopChecklistItems, ...officeChecklistItems];

export const initialStandards: Standard[] = allChecklistItems.map(item => ({
  id: item.id,
  checklistItemId: item.id,
  description: `El estado ideal para '${item.text.substring(0, 40)}...' implica un proceso claro y repetible.`,
  idealImageUrl: item.id === 3 ? 'https://picsum.photos/seed/seiton/600/400' : null,
}));

export const pristineStandards: Standard[] = allChecklistItems.map(item => ({
  id: item.id,
  checklistItemId: item.id,
  description: `El estado ideal para '${item.text.substring(0, 40)}...' implica un proceso claro y repetible.`,
  idealImageUrl: null,
}));


export const initialAreas: Area[] = [
  { id: 1, name: "Línea de Ensamblaje A", description: "Ensamblaje principal del producto y control de calidad inicial.", type: 'Taller' },
  { id: 2, name: "Almacén Sección B", description: "Almacenamiento de materias primas y componentes.", type: 'Taller' },
  { id: 3, name: "Oficina de Administración", description: "Área de trabajo para personal administrativo y de gestión.", type: 'Oficina' },
];

export const initialAudits: Audit[] = [];

export const initialVisualAudits: VisualAudit[] = [];
