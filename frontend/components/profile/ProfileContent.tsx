'use client';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, LoaderCircle } from 'lucide-react';

const ProfileContent = () => {
  const { user, isLoading, logout } = useAuth();
  const [isLoadingOut, setIsLoadingOut] = useState<boolean>(false);
  const [errorUserOut, setErrorUserOut] = useState<string | null>(null);
  const routerHome = useRouter();

  const handleLogout = async () => {
    setErrorUserOut(null);
    setIsLoadingOut(true);

    try {
      await logout();
      routerHome.replace('/');
    } catch (err) {
      console.error('Error al cerrar sesión', err);
      setErrorUserOut('No se pudo cerrar sesión. Intentalo de nuevo.');
      setIsLoadingOut(false);
    }
  };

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

  // verifica que no haya usuario con sesion y isLoading avisa que el usuario ha cerrado sesion
  if (!user && isLoadingOut) {
    return <LoaderCircle className='animate-spin'/>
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

      <div className=''>
        <button type='button' onClick={handleLogout} disabled={isLoadingOut} className='flex flex-row gap-2 bg-red-400 text-white transition-all ease-in-out duration-300 hover:text-black rounded p-1 hover:scale-105 cursor-pointer'>
          {isLoadingOut ? (
            <>
              <LoaderCircle className='animate-spin'/>
              <span>Cerrando sesión</span>
            </>
          ) : (
            <>
              <LogOut />
              <span>Cerrar sesión</span>
            </>
          )}
        </button>
        {errorUserOut && (
          <p className='text-error'>
            {errorUserOut}
          </p>
        )}
      </div>
    </>
  );
};

export default ProfileContent;
