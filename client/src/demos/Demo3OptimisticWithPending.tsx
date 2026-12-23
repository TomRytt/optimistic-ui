import { useOptimistic, useState, useTransition } from 'react';
import { DemoUI } from '../components/DemoUI';
import { catchPokemon } from '../api/pokemon';
import { CatchState } from '../types';
import { getOptimisticState, sync, handleCatchError } from '../utils/catchHandlers';
import { useDelay } from '../contexts/DelayContext';
import styles from '../styles/demo.module.css';

const initialState: CatchState = {
  caught: false,
  status: 'idle',
  pokemon: 'charizard',
};

export function Demo3ReactHook() {
  const [actualState, setActualState] = useState<CatchState>(initialState);
  const [hasSimulatedMismatch, setHasSimulatedMismatch] = useState(false);
  const { delay } = useDelay();

  const [isPending, startTransition] = useTransition();

  const [optimisticState, setOptimisticState] = useOptimistic(
    actualState,
    (state, newState: Partial<CatchState>) => ({
      ...state,
      ...newState,
    })
  );

  const handleThrow = (ballType: 'pokeball' | 'masterball') => {
    startTransition(async () => {
      // 1️⃣ Optimistic update (catching with wiggle)
      setOptimisticState({
        ...getOptimisticState(ballType, true),
        pokemon: 'charizard',
        syncMessage: 'Syncing with server...',
      });

      try {
        // 2️⃣ Simulate 200 OK mismatch on first Pokeball throw
        if (ballType === 'pokeball' && !hasSimulatedMismatch) {
          await new Promise((resolve) => setTimeout(resolve, delay * 1000));
          setHasSimulatedMismatch(true);

          sync(
            setActualState,
            {
              success: true,
              pokemon: 'zubat',
              message: '200 OK · Server returned Zubat instead — synced!',
            },
            ballType
          );
          return;
        }

        // 3️⃣ Normal server validation (e.g., Master Ball or retry)
        const result = await catchPokemon(ballType, delay);
        sync(
          setActualState,
          {
            ...result,
            pokemon: 'charizard',
            message:
              ballType === 'masterball'
                ? '200 OK · Master Ball confirmed Charizard!'
                : result.message,
          },
          ballType
        );
      } catch (error) {
        handleCatchError(setActualState, error);
      }
    });
  };

  const handleThrowPokeball = () => handleThrow('pokeball');
  const handleThrowMasterball = () => handleThrow('masterball');
  const handleReset = () => {
    setActualState(initialState);
    setHasSimulatedMismatch(false);
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Demo 3: Optimistic (With Pending)</h1>
      <DemoUI
        state={optimisticState}
        onThrowPokeball={handleThrowPokeball}
        onThrowMasterball={handleThrowMasterball}
        handleReset={handleReset}
        showWiggle={isPending}
      />
    </div>
  );
}
