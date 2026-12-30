"use client";

import { Building2, Plus } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { CreateSiteModal } from "@/components/CreateSiteModal";
import { SiteCard } from "@/components/SiteCard";
import { useAuth } from "@/hooks/useAuth";
import { useDashboardViewModel } from "@/hooks/useDashboardViewModel";

export default function DashboardPage() {
  const { user, isAdmin, isChecking, logout } = useAuth({ requireAuth: true });
  const {
    sites,
    isLoading,
    error,
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal,
    updatingSiteId,
    createSite,
    advanceStatus,
  } = useDashboardViewModel(!isChecking && Boolean(user));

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

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Obras Cadastradas
            </h1>
            <p className="text-sm text-slate-500">
              Acompanhamento geral das frentes de serviço
            </p>
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" />
              Nova Obra
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
              />
            ))}
          </div>
        ) : sites.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <Building2 className="mb-3 h-10 w-10 text-slate-400" />
            <p className="text-sm font-medium text-slate-700">
              Nenhuma obra cadastrada ainda.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {sites.map((site) => (
              <SiteCard
                key={site.id}
                site={site}
                isAdmin={isAdmin}
                isUpdating={updatingSiteId === site.id}
                onAdvanceStatus={advanceStatus}
              />
            ))}
          </div>
        )}
      </main>

      <CreateSiteModal
        isOpen={isCreateModalOpen}
        onClose={closeCreateModal}
        onSubmit={createSite}
      />
    </div>
  );
}
