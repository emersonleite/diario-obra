'use client';

import { ArrowLeft, Cloud, CloudRain, Sun } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AppHeader } from '@/components/AppHeader';
import { useAuth } from '@/hooks/useAuth';
import { useDailyLogFormViewModel } from '@/hooks/useDailyLogFormViewModel';
import type { WeatherCondition } from '@/types/contracts';

const WEATHER_OPTIONS: Array<{
  value: WeatherCondition;
  label: string;
  icon: typeof Sun;
}> = [
  { value: 'SUNNY', label: 'Sol', icon: Sun },
  { value: 'CLOUDY', label: 'Nublado', icon: Cloud },
  { value: 'RAINY', label: 'Chuva', icon: CloudRain },
];

export default function NewDailyLogPage() {
  const params = useParams<{ id: string }>();
  const siteId = params?.id ?? '';
  const { user, isChecking, logout } = useAuth({ requireAuth: true });
  const {
    site,
    stages,
    selectedStage,
    remainingToComplete,
    isLoading,
    loadError,
    stageId,
    setStageId,
    date,
    setDate,
    weather,
    setWeather,
    workforceCount,
    setWorkforceCount,
    progressDelta,
    setProgressDelta,
    notes,
    setNotes,
    submitError,
    isSubmitting,
    handleSubmit,
  } = useDailyLogFormViewModel(siteId, !isChecking && Boolean(user));

  if (isChecking || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-slate-500">Carregando sessão...</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader user={user} onLogout={logout} />

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-4">
          <Link
            href={`/sites/${siteId}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para {site?.name ?? 'Detalhes da Obra'}
          </Link>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            Registrar Diário de Obra
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Informe o avanço físico da frente de serviço no dia
          </p>

          {loadError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {loadError}
            </div>
          )}

          {isLoading ? (
            <div className="mt-6 h-64 animate-pulse rounded-xl bg-slate-100" />
          ) : stages.length === 0 ? (
            <p className="mt-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              Esta obra ainda não possui etapas cadastradas. Solicite ao
              Engenheiro Coordenador para criar ao menos uma etapa antes de
              lançar o diário.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="stage-select"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Etapa / Frente de Serviço
                </label>
                <select
                  id="stage-select"
                  value={stageId}
                  onChange={(e) => setStageId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-base focus:border-slate-900 focus:outline-none"
                >
                  {stages.map((stage) => (
                    <option key={stage.id} value={stage.id}>
                      {stage.name} ({stage.completedPercentage}% concluído)
                    </option>
                  ))}
                </select>
                {selectedStage && (
                  <p className="mt-1 text-xs text-slate-500">
                    Faltam <strong>{remainingToComplete}%</strong> para concluir
                    esta etapa.
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="log-date"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Data
                  </label>
                  <input
                    id="log-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base focus:border-slate-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="workforce"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Efetivo em Campo
                  </label>
                  <input
                    id="workforce"
                    type="number"
                    min="1"
                    required
                    value={workforceCount}
                    onChange={(e) => setWorkforceCount(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <span className="mb-1.5 block text-sm font-medium text-slate-700">
                  Condição Climática
                </span>
                <div className="grid grid-cols-3 gap-3">
                  {WEATHER_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = weather === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setWeather(opt.value)}
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border py-3 text-sm font-medium transition ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="progress-delta"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Avanço Realizado no Dia (%)
                </label>
                <input
                  id="progress-delta"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={remainingToComplete}
                  required
                  value={progressDelta}
                  onChange={(e) => setProgressDelta(e.target.value)}
                  placeholder={`Máximo: ${remainingToComplete}%`}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-base focus:border-slate-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="notes"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Observações
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Atividades executadas, entregas de materiais ou observações..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                >
                  {submitError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || remainingToComplete <= 0}
                className="w-full rounded-xl bg-slate-900 py-3.5 text-base font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
              >
                {isSubmitting ? 'Registrando...' : 'Salvar Diário de Obra'}
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
