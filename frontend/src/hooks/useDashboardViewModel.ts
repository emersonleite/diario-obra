'use client';

import { useCallback, useEffect, useState } from 'react';
import { ApiError, api } from '@/services/api';
import type {
  CreateSitePayload,
  PaginatedSites,
  Site,
  SiteStatus,
} from '@/types/contracts';

export function useDashboardViewModel(canLoad: boolean) {
  const [sites, setSites] = useState<Site[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [updatingSiteId, setUpdatingSiteId] = useState<string | null>(null);

  const loadSites = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await api.get<PaginatedSites>('/sites?page=1&limit=50');
      setSites(data.items);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível carregar as obras.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (canLoad) {
      void loadSites();
    }
  }, [canLoad, loadSites]);

  const createSite = useCallback(async (payload: CreateSitePayload) => {
    const created = await api.post<Site>('/sites', payload);
    setSites((prev) => [created, ...prev]);
    setIsCreateModalOpen(false);
  }, []);

  const advanceStatus = useCallback(async (siteId: string, nextStatus: SiteStatus) => {
    setUpdatingSiteId(siteId);
    setError(null);
    try {
      const updated = await api.patch<Site>(`/sites/${siteId}/status`, {
        status: nextStatus,
      });
      setSites((prev) =>
        prev.map((site) => (site.id === siteId ? updated : site)),
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Falha ao atualizar status da obra.',
      );
    } finally {
      setUpdatingSiteId(null);
    }
  }, []);

  return {
    sites,
    isLoading,
    error,
    isCreateModalOpen,
    openCreateModal: () => setIsCreateModalOpen(true),
    closeCreateModal: () => setIsCreateModalOpen(false),
    updatingSiteId,
    reload: loadSites,
    createSite,
    advanceStatus,
  };
}
