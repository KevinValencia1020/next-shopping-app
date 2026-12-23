'use client';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
const ProfileContent = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <>
        <div className='w-1/2 space-y-5 rounded-2xl bg-gray-200 p-4 animate-pulse'>
          <div className='h-5 w-3/5 rounded-lg bg-gray-300'></div>
          <div className='space-y-3 flex flex-row justify-between'>
            <div className='h-8 w-2/6 rounded-lg bg-gray-300'></div>
            <div className='h-8 w-2/6 rounded-lg bg-gray-300'></div>
          </div>
        </div>
      </>
    );
  }

  if (!user) {
    return (
      <div className='w-[90%] flex flex-col gap-5 bg-white rounded-lg shadow-md p-6 max-w-112 items-center justify-center'>
        <p className='text-center text-black'>No has iniciado sesión.</p>
        <div className='flex flex-row items-center justify-between gap-5'>
          <Link
            href='/login'
            className='bg-primario hover:bg-primario-hover text-white font-semibold py-2 px-4 rounded-md transition-colors duration-300 ease-in-out'
          >
            Iniciar sesión
          </Link>

          <Link
            href={'/register'}
            className='bg-primario hover:bg-primario-hover text-white font-semibold py-2 px-4 rounded-md transition-colors duration-300 ease-in-out'
          >
            Regístrate
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <p>Hola, {user.firstName}!</p>
    </>
  );
};

export default ProfileContent;
