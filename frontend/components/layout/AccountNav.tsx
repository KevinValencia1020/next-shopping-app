'use client';

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

const AccountNav = () => {
  const { user, isLoading } = useAuth();

  return (
    <>
      {isLoading && (
        <span className="block w-32 h-5 animate-pulse rounded bg-white/20" aria-hidden="true"></span>
      )}
      {user && (
        <span className="text-white font-semibold">Hola, {user.firstName}</span>
      )}
      {!user && !isLoading && (
        <Link href='/login' className='text-white hover:text-gray-300 font-semibold transition-colors duration-300 ease-in-out'>
          Hola, identifícate
        </Link>
      )}
    </>
  );
}

export default AccountNav;