'use client';

import {
  AlertTriangle,
  ArrowLeft,
  ClipboardPlus,
  Plus,
} from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { AppHeader } from '@/components/AppHeader';
import { CreateStageModal } from '@/components/CreateStageModal';
import { DailyLogList } from '@/components/DailyLogList';
import { StageProgressList } from '@/components/StageProgressList';
import { useAuth } from '@/hooks/useAuth';
import { useSiteDetailsViewModel } from '@/hooks/useSiteDetailsViewModel';

export default function SiteDetailsPage() {
  const params = useParams<{ id: string }>();
  const siteId = params?.id ?? '';
  const { user, isAdmin, isChecking, logout } = useAuth({ requireAuth: true });
  const {
    site,
    stages,
    logs,
    activeTab,
    setActiveTab,
    isLoading,
    error,
    totalPlannedPercentage,
    remainingPlannedPercentage,
    overallProgressPercentage,
    isCreateStageOpen,
    openCreateStageModal,
    closeCreateStageModal,
    createStage,
  } = useSiteDetailsViewModel(siteId, !isChecking && Boolean(user));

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

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-4">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para Obras
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoading || !site ? (
          <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        ) : (
          <>
            <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    {site.name}
                  </h1>
                  <p className="mt-1 text-sm text-slate-500">{site.location}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={openCreateStageModal}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                    >
                      <Plus className="h-4 w-4" />
                      Nova Etapa
                    </button>
                  )}
                  <Link
                    href={`/sites/${siteId}/logs/new`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    <ClipboardPlus className="h-4 w-4" />
                    Registrar Diário
                  </Link>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600">
                    <span>Progresso Físico Consolidado</span>
                    <span className="font-bold text-slate-900">
                      {overallProgressPercentage}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all"
                      style={{
                        width: `${Math.min(100, overallProgressPercentage)}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <div className="mb-1 flex items-center justify-between text-xs font-medium text-slate-600">
                    <span>Planejamento Alocado em Etapas</span>
                    <span className="font-bold text-slate-900">
                      {totalPlannedPercentage}% / 100%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-slate-800 transition-all"
                      style={{
                        width: `${Math.min(100, totalPlannedPercentage)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </section>

            <div className="mb-4 flex gap-2 border-b border-slate-200">
              <button
                type="button"
                onClick={() => setActiveTab('stages')}
                className={`border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === 'stages'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Etapas ({stages.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('logs')}
                className={`border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === 'logs'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Histórico de Diários ({logs.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('incidents')}
                className={`border-b-2 px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === 'incidents'
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                Ocorrências
              </button>
            </div>

            {activeTab === 'stages' && <StageProgressList stages={stages} />}
            {activeTab === 'logs' && <DailyLogList logs={logs} />}
            {activeTab === 'incidents' && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
                <AlertTriangle className="mb-2 h-8 w-8 text-amber-500" />
                <p className="text-sm font-medium text-slate-700">
                  Módulo de Ocorrências será habilitado no Marco 04.
                </p>
              </div>
            )}
          </>
        )}
      </main>

      <CreateStageModal
        isOpen={isCreateStageOpen}
        remainingPlannedPercentage={remainingPlannedPercentage}
        onClose={closeCreateStageModal}
        onSubmit={createStage}
      />
    </div>
  );
}
