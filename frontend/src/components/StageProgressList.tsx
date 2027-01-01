'use client';

import { Layers } from 'lucide-react';
import type { WorkStage } from '@/types/contracts';

interface StageProgressListProps {
  stages: WorkStage[];
}

export function StageProgressList({ stages }: StageProgressListProps) {
  if (stages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
        <Layers className="mb-2 h-9 w-9 text-slate-400" />
        <p className="text-sm font-medium text-slate-700">
          Nenhuma etapa cadastrada para esta obra.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {stages.map((stage) => (
        <div
          key={stage.id}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">
              {stage.name}
            </h3>
            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span>
                Peso na obra: <strong>{stage.plannedPercentage}%</strong>
              </span>
              <span>
                Concluído: <strong>{stage.completedPercentage}%</strong>
              </span>
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{
                width: `${Math.min(100, stage.completedPercentage)}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
