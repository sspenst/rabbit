import Link from 'next/link';
import React, { useContext } from 'react';
import { MainContext } from '../contexts/mainContext';

export default function SignIn() {
  const { signIn } = useContext(MainContext);
  const linkClassName = 'font-medium underline underline-offset-2 hover:text-rabbit';

  return (
    <div className='flex max-w-full flex-col items-center gap-4'>
      <button
        className='rounded-full bg-rabbit px-6 py-2 font-medium text-black transition hover:bg-rabbit-hover'
        onClick={signIn}
      >
        Sign in with Spotify
      </button>
      <p className='whitespace-nowrap text-center text-[10px] leading-5 sm:text-xs'>
        By signing in, you accept our{' '}
        <Link className={linkClassName} href='/end-user-agreement'>Terms</Link>
        {' '}and{' '}
        <Link className={linkClassName} href='/privacy-policy'>Privacy Policy</Link>.
      </p>
    </div>
  );
}
