'use client';

import {
  Calendar,
  Cloud,
  CloudRain,
  FileText,
  Sun,
  Users,
} from 'lucide-react';
import type { DailyLog, WeatherCondition } from '@/types/contracts';

interface DailyLogListProps {
  logs: DailyLog[];
}

const WEATHER_INFO: Record<
  WeatherCondition,
  { label: string; icon: typeof Sun; badgeClass: string }
> = {
  SUNNY: {
    label: 'Sol',
    icon: Sun,
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  CLOUDY: {
    label: 'Nublado',
    icon: Cloud,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  RAINY: {
    label: 'Chuva',
    icon: CloudRain,
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
};

export function DailyLogList({ logs }: DailyLogListProps) {
  if (logs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
        <FileText className="mb-2 h-9 w-9 text-slate-400" />
        <p className="text-sm font-medium text-slate-700">
          Nenhum diário de obra registrado ainda.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log) => {
        const weather = WEATHER_INFO[log.weather];
        const WeatherIcon = weather.icon;
        const formattedDate = new Date(`${log.date}T00:00:00`).toLocaleDateString(
          'pt-BR',
        );

        return (
          <article
            key={log.id}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900">
                  {log.stageName}
                </span>
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                  +{log.progressDelta}%
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${weather.badgeClass}`}
              >
                <WeatherIcon className="h-3.5 w-3.5" />
                {weather.label}
              </span>
            </div>

            <div className="mb-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formattedDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {log.workforceCount} trabalhadores
              </span>
              <span>Por: {log.authorName}</span>
            </div>

            {log.notes && (
              <p className="text-sm text-slate-700">{log.notes}</p>
            )}
          </article>
        );
      })}
    </div>
  );
}
