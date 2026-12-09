import React from 'react';
import { CheckCircle2, Clock, FlaskConical, PackageCheck, XCircle, FileCheck2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AppointmentStatus } from '../types/models';

export const StatusLabel: React.FC<{ status: AppointmentStatus }> = ({ status }) => {
  const { t } = useApp();

  const map: Record<
    AppointmentStatus,
    { label: string; classes: string; icon: React.ReactNode }
  > = {
    Pending: {
      label: t.statusPending,
      classes: 'bg-amber-50 text-amber-900 border-amber-200',
      icon: <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />,
    },
    Approved: {
      label: t.statusApproved,
      classes: 'bg-emerald-50 text-emerald-900 border-emerald-200',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />,
    },
    Rejected: {
      label: t.statusRejected,
      classes: 'bg-red-50 text-red-900 border-red-200',
      icon: <XCircle className="w-3.5 h-3.5 text-red-700 shrink-0" />,
    },
    'Sample Collected': {
      label: t.statusSampleCollected,
      classes: 'bg-sky-50 text-sky-900 border-sky-200',
      icon: <PackageCheck className="w-3.5 h-3.5 text-sky-700 shrink-0" />,
    },
    'Testing in Progress': {
      label: t.statusTestingInProgress,
      classes: 'bg-indigo-50 text-indigo-900 border-indigo-200',
      icon: <FlaskConical className="w-3.5 h-3.5 text-indigo-700 shrink-0" />,
    },
    'Report Ready': {
      label: t.statusReportReady,
      classes: 'bg-[#E6F4EA] text-[#1B4D3E] border-[#B7DFC2]',
      icon: <FileCheck2 className="w-3.5 h-3.5 text-[#1B4D3E] shrink-0" />,
    },
  };

  const cfg = map[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded-md whitespace-nowrap ${cfg.classes}`}
    >
      {cfg.icon}
      <span>{cfg.label}</span>
    </span>
  );
};

export const PageBanner: React.FC<{
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, action }) => {
  return (
    <div className="border-b border-[#C4DFC8] bg-[#DCF0DF]">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-3xl space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14221B]">{title}</h1>
          {subtitle && <p className="text-sm sm:text-base text-[#4E6156] leading-relaxed">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </div>
  );
};
