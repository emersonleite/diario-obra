"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { ApiError, api } from "@/services/api";
import type {
  DailyLog,
  Site,
  WeatherCondition,
  WorkStage,
} from "@/types/contracts";
import { HttpStatusCode } from "@/types/http-status.enum";

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function useDailyLogFormViewModel(siteId: string, canLoad: boolean) {
  const router = useRouter();
  const [site, setSite] = useState<Site | null>(null);
  const [stages, setStages] = useState<WorkStage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [stageId, setStageId] = useState("");
  const [date, setDate] = useState(getTodayIsoDate());
  const [weather, setWeather] = useState<WeatherCondition>("SUNNY");
  const [workforceCount, setWorkforceCount] = useState("1");
  const [progressDelta, setProgressDelta] = useState("");
  const [notes, setNotes] = useState("");

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [siteData, stagesData] = await Promise.all([
        api.get<Site>(`/sites/${siteId}`),
        api.get<WorkStage[]>(`/sites/${siteId}/stages`),
      ]);
      setSite(siteData);
      setStages(stagesData);
      if (stagesData.length > 0 && !stageId) {
        setStageId(stagesData[0].id);
      }
    } catch (err) {
      setLoadError(
        err instanceof ApiError
          ? err.message
          : "Não foi possível carregar as etapas da obra.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [siteId, stageId]);

  useEffect(() => {
    if (canLoad && siteId) {
      void loadData();
    }
  }, [canLoad, loadData, siteId]);

  const selectedStage = useMemo(
    () => stages.find((s) => s.id === stageId) ?? null,
    [stages, stageId],
  );

  const remainingToComplete = useMemo(() => {
    if (!selectedStage) {
      return 100;
    }
    return Number(
      Math.max(0, 100 - selectedStage.completedPercentage).toFixed(2),
    );
  }, [selectedStage]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedStage) {
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);

    try {
      await api.post<DailyLog>(`/sites/${siteId}/logs`, {
        stageId: selectedStage.id,
        date,
        weather,
        workforceCount: Number(workforceCount),
        progressDelta: Number(progressDelta),
        notes: notes.trim() || undefined,
        expectedStageVersion: selectedStage.version,
      });
      router.push(`/sites/${siteId}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.statusCode === HttpStatusCode.CONFLICT) {
          setSubmitError(
            "Conflito: já existe um diário para esta etapa nesta data ou a etapa foi atualizada por outro usuário. Recarregue os dados e tente novamente.",
          );
          return;
        }
        setSubmitError(err.message);
        return;
      }
      setSubmitError("Não foi possível registrar o diário de obra.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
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
    reload: loadData,
    handleSubmit,
  };
}
