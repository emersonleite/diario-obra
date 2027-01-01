'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useEffect, useState } from 'react';
import { ApiError, api } from '@/services/api';
import { getAccessToken, saveAuthSession } from '@/services/auth-storage';
import type { AuthResponse, LoginPayload } from '@/types/contracts';
import { HttpStatusCode } from '@/types/http-status.enum';

export function useLoginViewModel() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (getAccessToken()) {
      router.replace('/dashboard');
    }
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const payload: LoginPayload = { email: email.trim(), password };
      const session = await api.post<AuthResponse>('/auth/login', payload, {
        skipAuth: true,
      });
      saveAuthSession(session);
      router.replace('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(
          err.statusCode === HttpStatusCode.UNAUTHORIZED
            ? 'E-mail ou senha inválidos.'
            : err.message,
        );
      } else {
        setError('Não foi possível conectar ao servidor.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    email,
    setEmail,
    password,
    setPassword,
    error,
    isSubmitting,
    handleSubmit,
  };
}
