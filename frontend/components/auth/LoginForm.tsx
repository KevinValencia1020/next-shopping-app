'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

interface FormData {
  email: string;
  password: string;
}

const LoginForm = () => {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`,
        {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
          },
          body: JSON.stringify(formData),
          credentials: 'include',
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al iniciar sesión');
      }

      login(data.user);
      router.replace('/');
    } catch (error) {
      console.error('Error al iniciar sesión', error);
      setError(
        error instanceof Error ? error.message : 'Error al iniciar sesión',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='w-[90%] flex flex-col gap-5 bg-white rounded-lg shadow-md p-6 max-w-112'>
      <h1 className='flex justify-center text-h1'>Iniciar sesión</h1>
      <form className='flex flex-col gap-4' onSubmit={handleSubmit}>
        <label className='flex flex-col gap-1'>
          <span>Correo</span>
          <input
            type='email'
            name='email'
            value={formData.email}
            onChange={handleChange}
            required
            maxLength={50}
            className='outline-none border border-gray-300 rounded-md px-2 py-1 focus:ring-2 focus:ring-primario'
          />
        </label>
        <label className='flex flex-col gap-1'>
          <span>Contraseña</span>
          <input
            type='password'
            name='password'
            value={formData.password}
            onChange={handleChange}
            minLength={8}
            required
            className='outline-none border border-gray-300 rounded-md px-2 py-1 focus:ring-2 focus:ring-primario'
          />
        </label>
        {error && (
          <p className='transition-colors duration-300 ease-in-out text-red-500'>
            {error}
          </p>
        )}

        <button
          type='submit'
          className='transition-colors duration-300 ease-in-out bg-primario hover:bg-primario-hover text-white font-semibold py-2 rounded-md'
          disabled={isLoading}
        >
          {isLoading ? 'Ingresando...' : 'Iniciar sesión'}
        </button>

        <Link href='/register' className='text-primario hover:text-primario-hover'>
          ¿No tienes una cuenta? Regístrate
        </Link>
      </form>
    </div>
  );
};

export default LoginForm;
