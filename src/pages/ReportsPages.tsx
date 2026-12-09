import React, { useMemo, useState } from 'react';
import { AlertTriangle, Download, FileText, Sprout } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SoilReport } from '../types/models';
import { downloadSoilReportPdf, evaluateNutrientLevel } from '../utils/pdfReport';
import { PageBanner } from '../components/UiPrimitives';
import { NearbyCentresMap } from '../components/NearbyCentresMap';
import { AiChatPanel } from '../components/AiAssistantWidget';

const NutrientBox: React.FC<{
  label: string;
  value: string;
  metric: 'ph' | 'ec' | 'oc' | 'n' | 'p' | 'k';
  raw: number;
}> = ({ label, value, metric, raw }) => {
  const status = evaluateNutrientLevel(metric, raw);
  const toneClasses =
    status.tone === 'optimal'
      ? 'text-[#1B4D3E] bg-[#E6F4EA] border-[#B7DFC2]'
      : status.tone === 'warning'
      ? 'text-amber-900 bg-amber-50 border-amber-200'
      : 'text-red-900 bg-red-50 border-red-200';

  return (
    <div className="bg-[#FAFBF9] border border-[#E2E8DF] rounded-lg p-3.5 space-y-1.5">
      <div className="text-xs text-[#4E6156]">{label}</div>
      <div className="text-lg font-mono font-bold text-[#14221B] tabular-nums">{value}</div>
      <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded border ${toneClasses}`}>
        {status.label}
      </span>
    </div>
  );
};

export const ReportsPage: React.FC = () => {
  const { t, reports, currentFarmer, navigate } = useApp();
  const [selectedId, setSelectedId] = useState<string>('');

  const visibleReports = useMemo(() => {
    if (!currentFarmer) return reports;
    const own = reports.filter((r) => r.farmerId === currentFarmer.id);
    return own.length > 0 ? own : reports;
  }, [reports, currentFarmer]);

  const activeReport: SoilReport | null = useMemo(() => {
    return visibleReports.find((r) => r.reportId === selectedId) || visibleReports[0] || null;
  }, [visibleReports, selectedId]);

  return (
    <div>
      <PageBanner
        title={t.reportsTitle}
        subtitle="Inspect detailed soil parameter values and download A4 PDF soil health reports."
        action={
          <button
            type="button"
            onClick={() => navigate('download')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#1B4D3E] text-white text-sm font-semibold rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.downloadPdf}</span>
          </button>
        }
      />

      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8 space-y-6">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>
            <strong>{t.demoReportBadge}:</strong> Sample soil testing values shown below are demonstration data for prototype evaluation and are not official laboratory or government test results.
          </span>
        </div>

        {visibleReports.length === 0 ? (
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-8 text-center text-sm text-[#4E6156]">
            No soil testing reports available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Report History List */}
            <div className="lg:col-span-4 space-y-3">
              <h2 className="text-sm font-bold text-[#14221B]">Report History ({visibleReports.length})</h2>
              {visibleReports.map((r) => {
                const isSelected = activeReport?.reportId === r.reportId;
                return (
                  <button
                    key={r.reportId}
                    type="button"
                    onClick={() => setSelectedId(r.reportId)}
                    className={`w-full text-start p-4 rounded-xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#F3F8F4] border-[#1B4D3E]'
                        : 'bg-white border-[#E2E8DF] hover:border-[#B6C7B2]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#1B4D3E]">
                        {r.reportId}
                      </span>
                      <span className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                        DEMO DATA
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-[#14221B] mt-1">{r.farmerName}</div>
                    <div className="text-xs text-[#4E6156] mt-0.5 tabular-nums">
                      {r.sampleId} · {r.testingDate}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Report Detail */}
            {activeReport && (
              <div className="lg:col-span-8 bg-white border border-[#E2E8DF] rounded-xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#EDF2EA]">
                  <div>
                    <span className="text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                      {t.demoReportBadge}
                    </span>
                    <h2 className="text-2xl font-bold text-[#14221B] mt-2">
                      {activeReport.reportId}
                    </h2>
                    <p className="text-xs text-[#4E6156] mt-0.5">
                      {t.appointmentIdLabel}:{' '}
                      <span className="font-mono font-semibold">{activeReport.appointmentId}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadSoilReportPdf(activeReport)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1B4D3E] hover:bg-[#143D30] text-white text-sm font-semibold rounded-lg cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>{t.downloadPdf}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <div className="text-[#4E6156]">{t.farmerName}</div>
                    <div className="font-semibold text-[#14221B] mt-0.5">{activeReport.farmerName}</div>
                  </div>
                  <div>
                    <div className="text-[#4E6156]">{t.sampleId}</div>
                    <div className="font-mono font-semibold text-[#14221B] mt-0.5">
                      {activeReport.sampleId}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#4E6156]">{t.soilType}</div>
                    <div className="font-semibold text-[#14221B] mt-0.5">{activeReport.soilType}</div>
                  </div>
                  <div>
                    <div className="text-[#4E6156]">{t.testingDate}</div>
                    <div className="font-mono font-semibold text-[#14221B] mt-0.5 tabular-nums">
                      {activeReport.testingDate}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <NutrientBox
                    label={t.phValue}
                    value={activeReport.phValue.toFixed(2)}
                    metric="ph"
                    raw={activeReport.phValue}
                  />
                  <NutrientBox
                    label={t.ecValue}
                    value={`${activeReport.electricalConductivity.toFixed(2)} dS/m`}
                    metric="ec"
                    raw={activeReport.electricalConductivity}
                  />
                  <NutrientBox
                    label={t.organicCarbon}
                    value={`${activeReport.organicCarbon.toFixed(2)} %`}
                    metric="oc"
                    raw={activeReport.organicCarbon}
                  />
                  <NutrientBox
                    label={t.nitrogen}
                    value={`${activeReport.nitrogen} kg/ha`}
                    metric="n"
                    raw={activeReport.nitrogen}
                  />
                  <NutrientBox
                    label={t.phosphorus}
                    value={`${activeReport.phosphorus} kg/ha`}
                    metric="p"
                    raw={activeReport.phosphorus}
                  />
                  <NutrientBox
                    label={t.potassium}
                    value={`${activeReport.potassium} kg/ha`}
                    metric="k"
                    raw={activeReport.potassium}
                  />
                </div>

                <div className="bg-[#FAFBF9] border border-[#E2E8DF] rounded-lg p-4 space-y-1">
                  <div className="text-xs font-bold text-[#14221B]">{t.labRemarks}</div>
                  <p className="text-sm text-[#4E6156] leading-relaxed">{activeReport.labRemarks}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const DownloadReportsPage: React.FC = () => {
  const { t, reports, currentFarmer } = useApp();

  const list = useMemo(() => {
    if (!currentFarmer) return reports;
    const own = reports.filter((r) => r.farmerId === currentFarmer.id);
    return own.length > 0 ? own : reports;
  }, [reports, currentFarmer]);

  return (
    <div>
      <PageBanner
        title={t.downloadPdf}
        subtitle="Download printable A4 PDF soil testing reports or uploaded laboratory PDF documents."
      />

      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-10 space-y-4">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900">
          <strong>{t.demoReportBadge}:</strong> Downloaded PDFs are clearly stamped as prototype demonstration reports.
        </div>

        <div className="bg-white border border-[#E2E8DF] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F3F6F1] border-b border-[#E2E8DF] text-[#14221B]">
                <tr>
                  <th className="py-3 px-4 font-semibold">{t.reportId}</th>
                  <th className="py-3 px-4 font-semibold">{t.farmerName}</th>
                  <th className="py-3 px-4 font-semibold">{t.sampleId}</th>
                  <th className="py-3 px-4 font-semibold">{t.testingDate}</th>
                  <th className="py-3 px-4 font-semibold text-end">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2EA]">
                {list.map((r) => (
                  <tr key={r.reportId} className="hover:bg-[#FAFBF9]">
                    <td className="py-3 px-4 font-mono font-bold text-[#1B4D3E]">
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        {r.reportId}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#14221B]">{r.farmerName}</td>
                    <td className="py-3 px-4 font-mono text-[#4E6156]">{r.sampleId}</td>
                    <td className="py-3 px-4 tabular-nums text-[#4E6156]">{r.testingDate}</td>
                    <td className="py-3 px-4 text-end">
                      <button
                        type="button"
                        onClick={() => downloadSoilReportPdf(r)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1B4D3E] text-white font-semibold rounded-md hover:bg-[#143D30] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{t.downloadPdf}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CentresPage: React.FC<{ quotaExceeded?: boolean }> = ({ quotaExceeded }) => {
  const { t } = useApp();
  return (
    <div>
      <PageBanner
        title={t.centresTitle}
        subtitle="Search by village, district, taluk, or PIN code, pin your agricultural plot location, and select a centre for booking."
      />
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8">
        <NearbyCentresMap quotaExceeded={quotaExceeded} />
      </div>
    </div>
  );
};

export const AiAssistantPage: React.FC = () => {
  const { t } = useApp();

  return (
    <div>
      <PageBanner
        title={t.aiTitle}
        subtitle="Ask soil health, pH, Organic Carbon, NPK, or portal workflow questions in your selected Indian language."
      />
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <AiChatPanel embedded />
        </div>
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-[#E2E8DF] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#14221B]">
              <Sprout className="w-4 h-4 text-[#1B4D3E]" />
              <span>What BHOO-MITRA AI Explains</span>
            </div>
            <ul className="text-xs text-[#4E6156] space-y-2 list-disc ps-4 leading-relaxed">
              <li>Proper 15 cm zig-zag soil sample collection &amp; shade drying</li>
              <li>Understanding Soil pH (acidic, neutral, alkaline) and salinity (EC)</li>
              <li>Role of Organic Carbon, Nitrogen (N), Phosphorus (P), and Potassium (K)</li>
              <li>Step-by-step guidance for booking, tracking, and PDF report access</li>
            </ul>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 leading-relaxed">
            <strong>Safety Rule:</strong> BHOO-MITRA AI never invents laboratory test results and never prescribes unsupported fertilizer doses without a completed lab report.
          </div>
        </div>
      </div>
    </div>
  );
};
