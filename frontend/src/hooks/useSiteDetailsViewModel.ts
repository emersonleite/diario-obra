'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError, api } from '@/services/api';
import type {
  CreateStagePayload,
  DailyLog,
  Site,
  WorkStage,
} from '@/types/contracts';

export type SiteDetailTab = 'stages' | 'logs' | 'incidents';

export function useSiteDetailsViewModel(siteId: string, canLoad: boolean) {
  const [site, setSite] = useState<Site | null>(null);
  const [stages, setStages] = useState<WorkStage[]>([]);
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [activeTab, setActiveTab] = useState<SiteDetailTab>('stages');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateStageOpen, setIsCreateStageOpen] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [siteData, stagesData, logsData] = await Promise.all([
        api.get<Site>(`/sites/${siteId}`),
        api.get<WorkStage[]>(`/sites/${siteId}/stages`),
        api.get<DailyLog[]>(`/sites/${siteId}/logs`),
      ]);
      setSite(siteData);
      setStages(stagesData);
      setLogs(logsData);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível carregar os detalhes da obra.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [siteId]);

  useEffect(() => {
    if (canLoad && siteId) {
      void loadData();
    }
  }, [canLoad, loadData, siteId]);

  const totalPlannedPercentage = useMemo(
    () =>
      Number(
        stages.reduce((sum, s) => sum + s.plannedPercentage, 0).toFixed(2),
      ),
    [stages],
  );

  const overallProgressPercentage = useMemo(() => {
    if (stages.length === 0) {
      return 0;
    }
    const weighted = stages.reduce(
      (sum, s) => sum + (s.plannedPercentage * s.completedPercentage) / 100,
      0,
    );
    return Number(weighted.toFixed(1));
  }, [stages]);

  const createStage = useCallback(
    async (payload: CreateStagePayload) => {
      const created = await api.post<WorkStage>(
        `/sites/${siteId}/stages`,
        payload,
      );
      setStages((prev) => [...prev, created]);
      setIsCreateStageOpen(false);
    },
    [siteId],
  );

  return {
    site,
    stages,
    logs,
    activeTab,
    setActiveTab,
    isLoading,
    error,
    totalPlannedPercentage,
    remainingPlannedPercentage: Number(
      Math.max(0, 100 - totalPlannedPercentage).toFixed(2),
    ),
    overallProgressPercentage,
    isCreateStageOpen,
    openCreateStageModal: () => setIsCreateStageOpen(true),
    closeCreateStageModal: () => setIsCreateStageOpen(false),
    createStage,
    reload: loadData,
  };
}
