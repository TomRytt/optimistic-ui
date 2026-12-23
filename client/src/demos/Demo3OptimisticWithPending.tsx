import { useEffect, useOptimistic, useState, useTransition } from 'react';
import { DemoUI } from '../components/DemoUI';
import { catchPokemon } from '../api/pokemon';
import { CatchState } from '../types';
import { sync, handleCatchError } from '../utils/catchHandlers';
import { useDelay } from '../contexts/DelayContext';
import styles from '../styles/demo.module.css';
import controlStyles from '../styles/charizard.module.css';

const initialState: CatchState = {
  caught: false,
  status: 'idle',
  pokemon: 'charizard',
};

export function Demo3ReactHook() {
  const [actualState, setActualState] = useState<CatchState>(initialState);
  const [hasSimulatedMismatch, setHasSimulatedMismatch] = useState(false);
  const [simulateServerError, setSimulateServerError] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string>();
  const { delay } = useDelay();

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!errorNotice) return;
    const timeoutId = window.setTimeout(() => setErrorNotice(undefined), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [errorNotice]);

  const [optimisticState, setOptimisticState] = useOptimistic(
    actualState,
    (state, newState: Partial<CatchState>) => ({
      ...state,
      ...newState,
    })
  );

  const handleThrow = (ballType: 'pokeball' | 'masterball') => {
    setErrorNotice(undefined);
    startTransition(async () => {
      setOptimisticState({
        caught: true,
        status: 'caught',
        caughtWithBall: ballType,
        pokemon: 'charizard',
      });

      try {
        if (simulateServerError) {
          await new Promise((resolve) => setTimeout(resolve, delay * 1000));
          throw new Error('Simulated server error');
        }

        // 2️⃣ Simulate 200 OK mismatch on first Pokeball throw
        if (ballType === 'pokeball' && !hasSimulatedMismatch) {
          await new Promise((resolve) => setTimeout(resolve, delay * 1000));
          setHasSimulatedMismatch(true);

          sync(
            setActualState,
            {
              success: true,
              pokemon: 'zubat',
              message: 'Zubat Caught!',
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
            message: ballType === 'masterball' ? 'Charizard Caught!' : result.message,
          },
          ballType
        );
      } catch (error) {
        setErrorNotice(error instanceof Error ? error.message : 'The server request failed');
        handleCatchError(setActualState, error);
      }
    });
  };

  const handleThrowPokeball = () => handleThrow('pokeball');
  const handleThrowMasterball = () => handleThrow('masterball');
  const handleReset = () => {
    setActualState(initialState);
    setHasSimulatedMismatch(false);
    setErrorNotice(undefined);
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Demo 3: Optimistic (Handled)</h1>
      <DemoUI
        state={optimisticState}
        onThrowPokeball={handleThrowPokeball}
        onThrowMasterball={handleThrowMasterball}
        handleReset={handleReset}
        showWiggle={isPending}
        disableWhenNotIdle={isPending}
        resetDisabled={isPending}
        pendingMessage={isPending ? 'Catching Charizard...' : undefined}
        additionalControl={
          <label className={controlStyles.errorToggle}>
            <input
              type="checkbox"
              checked={simulateServerError}
              disabled={isPending}
              onChange={(event) => setSimulateServerError(event.target.checked)}
            />
            Simulate server error
          </label>
        }
        errorNotice={errorNotice}
        statusDisplay={
          isPending
            ? { label: 'UI', message: 'Charizard Caught!' }
            : actualState.syncMessage
              ? { label: 'Server', message: actualState.syncMessage }
              : undefined
        }
      />
    </div>
  );
}
