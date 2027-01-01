'use client';

import { X } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { ApiError } from '@/services/api';
import type { CreateSitePayload } from '@/types/contracts';

interface CreateSiteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateSitePayload) => Promise<void>;
}

export function CreateSiteModal({
  isOpen,
  onClose,
  onSubmit,
}: CreateSiteModalProps) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [expectedEndDate, setExpectedEndDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) {
    return null;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await onSubmit({
        name: name.trim(),
        location: location.trim(),
        expectedEndDate,
      });
      setName('');
      setLocation('');
      setExpectedEndDate('');
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Não foi possível criar a obra.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Nova Obra</h2>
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
              htmlFor="site-name"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Nome da Obra
            </label>
            <input
              id="site-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Residencial Parque das Flores"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="site-location"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Localização
            </label>
            <input
              id="site-location"
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ex.: Av. Paulista, 1000 - São Paulo/SP"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="site-end-date"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Previsão de Entrega
            </label>
            <input
              id="site-end-date"
              type="date"
              required
              value={expectedEndDate}
              onChange={(e) => setExpectedEndDate(e.target.value)}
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
              disabled={isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {isSubmitting ? 'Salvando...' : 'Criar Obra'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
