import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Audit, Area, FiveSCategory, allChecklistItems } from '../types';
import { Card, EmptyState } from './common';

interface DashboardProps {
  audits: Audit[];
  areas: Area[];
  conductAudit: () => void;
}

const ScoreCard: React.FC<{ title: string; value: string; subtext: string; color: string; }> = ({ title, value, subtext, color }) => (
    <div className="bg-white p-6 rounded-xl shadow-md border-l-4" style={{ borderColor: color }}>
        <h3 className="text-sm font-medium text-neutral-dark uppercase">{title}</h3>
        <p className={`text-3xl font-bold text-neutral-darkest`}>{value}</p>
        <p className="text-xs text-neutral-dark">{subtext}</p>
    </div>
);

const CategoryPerformanceChart: React.FC<{ audits: Audit[] }> = ({ audits }) => {
    const categoryScores: { [key in FiveSCategory]: { totalScore: number, count: number } } = {
        [FiveSCategory.SEIRI]: { totalScore: 0, count: 0 },
        [FiveSCategory.SEITON]: { totalScore: 0, count: 0 },
        [FiveSCategory.SEISO]: { totalScore: 0, count: 0 },
        [FiveSCategory.SEIKETSU]: { totalScore: 0, count: 0 },
        [FiveSCategory.SHITSUKE]: { totalScore: 0, count: 0 },
    };

    audits.forEach(audit => {
        audit.items.forEach(item => {
            const checklistItem = allChecklistItems.find(ci => ci.id === item.checklistItemId);
            if (checklistItem) {
                categoryScores[checklistItem.category].totalScore += item.score;
                categoryScores[checklistItem.category].count++;
            }
        });
    });

    const chartData = Object.entries(categoryScores).map(([category, data]) => ({
        subject: category.split(' - ')[1].split(' ')[0], // e.g., "Seiri"
        score: data.count > 0 ? parseFloat(((data.totalScore / (data.count * 5)) * 100).toFixed(1)) : 0,
        fullMark: 100,
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} unit="%" />
                <Radar name="Puntuación Media" dataKey="score" stroke="#0052CC" fill="#0052CC" fillOpacity={0.6} />
                <Tooltip />
            </RadarChart>
        </ResponsiveContainer>
    );
};

export const Dashboard: React.FC<DashboardProps> = ({ audits, areas, conductAudit }) => {
  if (audits.length === 0) {
    return (
      <EmptyState
        title="Bienvenido a 5S ProAudit"
        message="Aún no se han realizado auditorías. ¡Comience por realizar su primera auditoría para ver sus datos aquí!"
        buttonText="Realizar Primera Auditoría"
        onButtonClick={conductAudit}
      />
    );
  }

  const latestAudit = audits[0];
  const totalAudits = audits.length;
  const averageScore = (audits.reduce((sum, audit) => sum + audit.overallScore, 0) / totalAudits).toFixed(1);
  
  const areaNameMap = new Map(areas.map(area => [area.id, area.name]));

  const chartData = audits.map(audit => ({
    name: new Date(audit.date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' }),
    score: audit.overallScore,
    area: areaNameMap.get(audit.areaId) || 'Desconocida',
  })).reverse();

  const areaScores = areas.map(area => {
    const areaAudits = audits.filter(a => a.areaId === area.id);
    const avgScore = areaAudits.length > 0 
      ? (areaAudits.reduce((sum, audit) => sum + audit.overallScore, 0) / areaAudits.length)
      : 0;
    return { name: area.name, score: parseFloat(avgScore.toFixed(1)) };
  });

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-neutral-darkest">Panel de Control</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ScoreCard title="Puntuación Media General" value={`${averageScore}%`} subtext={`De ${totalAudits} auditorías`} color="#0052CC" />
        <ScoreCard title="Última Auditoría" value={`${latestAudit.overallScore}%`} subtext={`Área: ${areaNameMap.get(latestAudit.areaId)}`} color="#36B37E" />
        <ScoreCard title="Auditorías este Mes" value={audits.filter(a => new Date(a.date).getMonth() === new Date().getMonth()).length.toString()} subtext={`En ${new Date().toLocaleString('es-ES', { month: 'long' })}`} color="#FFAB00" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card title="Rendimiento en el Tiempo">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#DFE1E6" />
              <XAxis dataKey="name" stroke="#6B778C" />
              <YAxis stroke="#6B778C" unit="%" />
              <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #DFE1E6', borderRadius: '0.5rem' }} />
              <Legend />
              <Line type="monotone" dataKey="score" stroke="#0052CC" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Puntuación" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Puntuación Media por Área">
            <ResponsiveContainer width="100%" height={300}>
                <BarChart data={areaScores} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[0, 100]} unit="%" />
                    <YAxis dataKey="name" type="category" width={120}/>
                    <Tooltip />
                    <Bar dataKey="score" fill="#0747A6" name="Puntuación Media"/>
                </BarChart>
            </ResponsiveContainer>
        </Card>
      </div>
      
       <Card title="Rendimiento por Categoría 5S">
          <CategoryPerformanceChart audits={audits} />
       </Card>

      <Card title="Auditorías Recientes">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b-2 border-neutral-medium">
              <tr>
                <th className="p-3 text-sm font-semibold text-neutral-dark uppercase">Fecha</th>
                <th className="p-3 text-sm font-semibold text-neutral-dark uppercase">Área</th>
                <th className="p-3 text-sm font-semibold text-neutral-dark uppercase">Auditor</th>
                <th className="p-3 text-sm font-semibold text-neutral-dark uppercase">Puntuación</th>
              </tr>
            </thead>
            <tbody>
              {audits.slice(0, 5).map(audit => (
                <tr key={audit.id} className="border-b border-neutral-light hover:bg-neutral-light">
                  <td className="p-3">{new Date(audit.date).toLocaleDateString('es-ES')}</td>
                  <td className="p-3">{areaNameMap.get(audit.areaId) || 'Área Desconocida'}</td>
                  <td className="p-3">{audit.auditor}</td>
                  <td className="p-3 font-medium text-brand-primary">{audit.overallScore}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};