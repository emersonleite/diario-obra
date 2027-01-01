'use client';

import { ArrowRight, Calendar, ExternalLink, MapPin } from 'lucide-react';
import Link from 'next/link';
import type { Site, SiteStatus } from '@/types/contracts';

interface SiteCardProps {
  site: Site;
  isAdmin: boolean;
  isUpdating: boolean;
  onAdvanceStatus: (siteId: string, nextStatus: SiteStatus) => void;
}

const STATUS_LABELS: Record<SiteStatus, string> = {
  PLANNING: 'Planejamento',
  IN_PROGRESS: 'Em Andamento',
  COMPLETED: 'Concluída',
};

const STATUS_STYLES: Record<SiteStatus, string> = {
  PLANNING: 'bg-slate-100 text-slate-700 border-slate-200',
  IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const NEXT_STATUS_MAP: Partial<
  Record<SiteStatus, { status: SiteStatus; label: string }>
> = {
  PLANNING: { status: 'IN_PROGRESS', label: 'Iniciar Obra' },
  IN_PROGRESS: { status: 'COMPLETED', label: 'Concluir Obra' },
};

export function SiteCard({
  site,
  isAdmin,
  isUpdating,
  onAdvanceStatus,
}: SiteCardProps) {
  const nextTransition = NEXT_STATUS_MAP[site.status];
  const formattedDate = new Date(`${site.expectedEndDate}T00:00:00`).toLocaleDateString(
    'pt-BR',
  );

  return (
    <article className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300">
      <div>
        <div className="mb-3 flex items-start justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            {site.name}
          </h2>
          <span
            className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[site.status]}`}
          >
            {STATUS_LABELS[site.status]}
          </span>
        </div>

        <div className="space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{site.location}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>Previsão: {formattedDate}</span>
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3">
        <Link
          href={`/sites/${site.id}`}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Ver Detalhes
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        {isAdmin && nextTransition && (
          <button
            type="button"
            disabled={isUpdating}
            onClick={() => onAdvanceStatus(site.id, nextTransition.status)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            {isUpdating ? 'Atualizando...' : nextTransition.label}
            {!isUpdating && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
    </article>
  );
}
