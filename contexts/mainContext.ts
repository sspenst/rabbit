import { SpotifyApi, User } from '@sspenst/spotify-web-api';
import { createContext } from 'react';

interface MainContextInterface {
  isAccountActive: () => boolean;
  logOut: () => void;
  mounted: boolean;
  setSpotifyApi: React.Dispatch<React.SetStateAction<SpotifyApi | null | undefined>>;
  setUser: React.Dispatch<React.SetStateAction<User | undefined>>;
  signIn: () => void;
  spotifyApi: SpotifyApi | null | undefined;
  user: User | undefined;
}

export const MainContext = createContext<MainContextInterface>({
  isAccountActive: () => true,
  logOut: () => { return; },
  mounted: false,
  setSpotifyApi: () => { return; },
  setUser: () => { return; },
  signIn: () => { return; },
  spotifyApi: null,
  user: undefined,
});
