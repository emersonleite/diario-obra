'use client';

import { X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { ApiError } from '@/services/api';
import type { CreateStagePayload } from '@/types/contracts';

interface CreateStageModalProps {
  isOpen: boolean;
  remainingPlannedPercentage: number;
  onClose: () => void;
  onSubmit: (payload: CreateStagePayload) => Promise<void>;
}

export function CreateStageModal({
  isOpen,
  remainingPlannedPercentage,
  onClose,
  onSubmit,
}: CreateStageModalProps) {
  const [name, setName] = useState('');
  const [plannedPercentage, setPlannedPercentage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericPlanned = Number(plannedPercentage);

    if (numericPlanned > remainingPlannedPercentage) {
      setError(
        `O percentual planejado excede o saldo disponível (${remainingPlannedPercentage}%).`,
      );
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await onSubmit({
        name: name.trim(),
        plannedPercentage: numericPlanned,
      });
      setName('');
      setPlannedPercentage('');
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Não foi possível criar a etapa.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Nova Etapa</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="stage-name"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Nome da Etapa
            </label>
            <input
              id="stage-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Fundação"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="stage-planned"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              % Planejado da Obra (disponível: {remainingPlannedPercentage}%)
            </label>
            <input
              id="stage-planned"
              type="number"
              step="0.01"
              min="0.01"
              max={remainingPlannedPercentage}
              required
              value={plannedPercentage}
              onChange={(e) => setPlannedPercentage(e.target.value)}
              placeholder="Ex.: 25"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || remainingPlannedPercentage <= 0}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {isSubmitting ? 'Salvando...' : 'Criar Etapa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
