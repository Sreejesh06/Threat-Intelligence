import React, { useMemo, useState } from 'react';
import Sidebar from './Sidebar';
import MetricCard from './MetricCard';
import ThreatMap from './ThreatMap';
import RecentActivity from './RecentActivity';
import useThreatFeed from '../hooks/useThreatFeed';
import mockThreats from '../utils/threatMockData';
import FindingsSection from '../sections/FindingsSection';
import IncidentsSection from '../sections/IncidentsSection';
import ComplianceSection from '../sections/ComplianceSection';
import VaultSection from '../sections/VaultSection';
import IntegrationsSection from '../sections/IntegrationsSection';
import InputForm from './InputForm';
import ResultCard from './ResultCard';

const activities = [
  {title:'Policy "CIS Benchmark" applied', desc:'Applied to 3 assets • 8 mins ago', time:'8m'},
  {title:'Critical vulnerability detected', desc:'Found in nginx server • (CVE-2025-1234)', time:'11m'},
  {title:'SLA breach on Incident #4453', desc:'Response time exceeded by 2 hours', time:'2h'},
  {title:'Compliance scan started', desc:'Manual trigger • by John.D', time:'4h'},
  {title:'Report scheduled: "Monthly Summary"', desc:'Set to run on May 2, 10:00 UTC', time:'1d'},
  {title:'Export completed: Findings (CSV)', desc:'45 records downloaded', time:'1d 3h'},
  {title:'Remediation task marked complete', desc:'Resolved by admin • (Task #942)', time:'2d'},
  {title:'Critical vulnerability detected', desc:'Found in nginx server • (CVE-2025-1234)', time:'2d 6h'},
];

export default function Dashboard(){
  const [activeSection, setActiveSection] = useState('Dashboard');
  const [predictionResult, setPredictionResult] = useState(null);
  const sidebarItems = useMemo(
    () => ['Dashboard', 'Findings', 'Incidents', 'Compliance', 'Vault', 'Integrations'],
    [],
  );

  const wsUrl = import.meta.env.VITE_THREAT_WS_URL;
  const restUrl = import.meta.env.VITE_THREAT_REST_URL;

  const { threats, metrics, status, transport, error, isSimulating } = useThreatFeed({
    wsUrl,
    restUrl,
    pollInterval: 15000,
    fallbackData: mockThreats,
  });

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'Dashboard':
        return (
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {metrics.map((metric) => (
                  <MetricCard
                    key={metric.id}
                    title={metric.title}
                    value={metric.value}
                    delta={metric.delta}
                    color={metric.color}
                    progress={metric.progress}
                  />
                ))}
              </div>
            </div>

            <div className="col-span-12 xl:col-span-5 space-y-6">
              <InputForm onResult={setPredictionResult} />
              {predictionResult ? (
                predictionResult.error ? (
                  <div className="bg-red-900/40 border border-red-800 text-red-200 rounded-lg p-5">
                    <h3 className="font-semibold text-red-100 mb-1">Prediction Error</h3>
                    <p className="text-sm leading-relaxed">{predictionResult.error}</p>
                  </div>
                ) : (
                  <ResultCard
                    prediction={predictionResult.prediction}
                    probability={predictionResult.probability}
                  />
                )
              ) : (
                <div className="bg-[var(--card)]/60 border border-white/5 rounded-lg p-6 text-sm text-[var(--muted-2)]">
                  Submit flow metadata to generate a fresh prediction. Results will appear here.
                </div>
              )}
            </div>

            <div className="col-span-12 xl:col-span-7 space-y-6">
              <ThreatMap
                threats={threats}
                status={status}
                transport={transport}
                error={error}
                simulate={isSimulating}
                fallbackData={mockThreats}
                mapHeightClass="h-[24rem] lg:h-[28rem] xl:h-[32rem]"
              />
              <RecentActivity items={activities} />
            </div>

          </div>
        );
      case 'Findings':
        return <FindingsSection />;
      case 'Incidents':
        return <IncidentsSection />;
      case 'Compliance':
        return <ComplianceSection />;
      case 'Vault':
        return <VaultSection />;
      case 'Integrations':
        return <IntegrationsSection />;
      default:
        return (
          <div className="h-full flex flex-col items-center justify-center text-center text-[var(--muted-2)] bg-[var(--card)]/40 rounded-xl border border-white/5 p-10">
            <h2 className="text-2xl font-semibold text-white mb-2">{activeSection}</h2>
            <p className="max-w-md">
              This section is coming soon. Select "Dashboard" to view the live threat overview
              or continue building out the {activeSection.toLowerCase()} workspace here.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-dark)] text-white">
      <Sidebar
        items={sidebarItems}
        activeItem={activeSection}
        onSelect={setActiveSection}
      />
      <main className="flex-1 p-8 space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-white">{activeSection}</h1>
          {activeSection !== 'Dashboard' && (
            <div className="text-xs text-[var(--muted-2)]">
              Mock data preview. Wire this view to your backend when ready.
            </div>
          )}
        </div>
        {renderActiveSection()}
      </main>
    </div>
  );
}
