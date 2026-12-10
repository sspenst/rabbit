import '../styles/global.css';
import { SpotifyApi, User } from '@sspenst/spotify-web-api';
import { Analytics } from '@vercel/analytics/next';
import type { AppProps } from 'next/app';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { ThemeProvider } from 'next-themes';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast, Toaster } from 'react-hot-toast';
import Header from '../components/header';
import { MainContext } from '../contexts/mainContext';
import { resetPlayback } from '../helpers/audioControls';

const spotifyClientId = 'a16d23f0a5e34c73b8719bd006b90464';
const spotifyScopes = ['user-library-read', 'user-library-modify'];

export default function App({ Component, pageProps }: AppProps) {
  const [mounted, setMounted] = useState(false);
  const router = useRouter();
  const spotifyAuthApi = useRef<SpotifyApi | undefined>(undefined);
  const authGeneration = useRef(0);
  const accountGeneration = useRef(0);
  const [accountKey, setAccountKey] = useState(0);
  const [spotifyApi, setSpotifyApi] = useState<SpotifyApi | null>();
  const [user, setUser] = useState<User>();

  const isAccountActive = useCallback(() => accountKey === accountGeneration.current, [accountKey]);

  function clearAccountState() {
    accountGeneration.current += 1;
    setAccountKey(accountGeneration.current);
    resetPlayback();
    toast.remove();
    setUser(undefined);
  }

  function logOut() {
    // Clear credentials before navigating, since route changes restore a saved session.
    authGeneration.current += 1;
    clearAccountState();
    spotifyAuthApi.current?.logOut();
    sessionStorage.removeItem('rabbit:sign-in-return');
    setSpotifyApi(null);
    void router.replace('/', undefined, { shallow: true });
  }

  function signIn() {
    authGeneration.current += 1;
    clearAccountState();
    sessionStorage.setItem('rabbit:sign-in-return', router.asPath);
    void spotifyAuthApi.current?.authenticate();
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const redirectUri = `${location.protocol}//${location.host}/`;
    const api = SpotifyApi.withUserAuthorization(spotifyClientId, redirectUri, spotifyScopes);

    spotifyAuthApi.current = api;
    const generation = ++authGeneration.current;

    async function restoreSession() {
      try {
        const isAuthorizationCallback = Boolean(router.query.code);
        const accessToken = isAuthorizationCallback ?
          (await api.authenticate()).accessToken :
          await api.getAccessToken();

        if (generation !== authGeneration.current) {
          return;
        }

        setSpotifyApi(accessToken ? api : null);

        if (accessToken && isAuthorizationCallback) {
          const returnPath = sessionStorage.getItem('rabbit:sign-in-return');

          sessionStorage.removeItem('rabbit:sign-in-return');

          if (returnPath?.startsWith('/') && !returnPath.startsWith('//')) {
            await router.replace(returnPath, undefined, { shallow: true });
          }
        }
      } catch (error) {
        if (generation === authGeneration.current) {
          console.error('Spotify authentication failed', error);
          setSpotifyApi(null);
        }
      }
    }

    void restoreSession();
  }, [router, router.isReady, router.query.code]);

  return (
    <ThemeProvider attribute='class' enableSystem>
      <MainContext.Provider value={{
        isAccountActive,
        logOut: logOut,
        mounted: mounted,
        setSpotifyApi: setSpotifyApi,
        setUser: setUser,
        signIn: signIn,
        spotifyApi: spotifyApi,
        user: user,
      }}>
        <Head>
          <title>Rabbit</title>
          <meta name='description' content='Discover new tracks using Spotify&apos;s audio features' />
        </Head>
        <Toaster position='bottom-center' toastOptions={{
          icon: null,
          style: {
            backgroundColor: 'var(--color-rabbit)',
            borderRadius: '0.75rem',
            color: 'black',
            paddingLeft: '20px',
            paddingRight: '20px',
          },
        }} />
        {router.pathname !== '/' && <Header />}
        <main>
          <Component key={accountKey} {...pageProps} />
        </main>
      </MainContext.Provider>
      <Analytics />
    </ThemeProvider>
  );
}
