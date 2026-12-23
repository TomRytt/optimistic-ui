export type Status = 'idle' | 'catching' | 'caught' | 'escaped';
export type BallType = 'pokeball' | 'masterball' | null;
export type PokemonType = 'charizard' | 'zubat';

export interface CatchState {
  caught: boolean;
  status: Status;
  currentBall?: BallType;
  caughtWithBall?: BallType;
  pokemon?: PokemonType;
  syncMessage?: string;
}

export interface CatchResponse {
  success: boolean;
  message: string;
  pokemon?: PokemonType; // Optional from server
}
