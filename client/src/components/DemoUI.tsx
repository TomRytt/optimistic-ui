import type { ReactNode } from 'react';
import { CatchState } from '../types';
import { Buttons } from './Buttons';
import { Sprite } from './Sprite';
import { Spinner } from './Spinner';
import styles from '../styles/charizard.module.css';

interface CharizardUIProps {
  state: CatchState;
  handleReset: () => void;
  onThrowPokeball?: () => void;
  onThrowMasterball?: () => void;
  showSpinner?: boolean;
  showWiggle?: boolean;
  disableWhenNotIdle?: boolean;
  resetDisabled?: boolean;
  additionalControl?: ReactNode;
  pendingMessage?: string;
  errorNotice?: string;
  statusDisplay?: {
    label: string;
    message: string;
  };
}

export function DemoUI({
  state,
  onThrowPokeball,
  onThrowMasterball,
  handleReset,
  showSpinner = false,
  showWiggle = false,
  disableWhenNotIdle = false,
  resetDisabled,
  additionalControl,
  pendingMessage,
  errorNotice,
  statusDisplay,
}: CharizardUIProps) {
  const pokemonName = state.pokemon === 'zubat' ? 'Zubat' : 'Charizard';

  const getStatusText = () => {
    switch (state.status) {
      case 'idle':
        return 'Wild Charizard appeared!';
      case 'catching':
        return 'Catching...';
      case 'caught':
        return `${pokemonName} Caught!`;
      case 'escaped':
        return 'Charizard Escaped!';
    }
  };

  const getStatusClass = () => {
    if (state.status === 'caught') {
      return state.pokemon === 'zubat'
        ? `${styles.status} ${styles.caughtMismatch}`
        : `${styles.status} ${styles.caught}`;
    }

    return `${styles.status} ${styles[state.status] ?? ''}`;
  };

  const shouldShowSpinner = showSpinner && state.status === 'catching';
  const shouldDisable =
    state.status === 'catching' || (disableWhenNotIdle && state.status !== 'idle');

  const subtext =
    state.status === 'catching' ? (state.syncMessage ?? 'Syncing with server...') : pendingMessage;
  const statusClassName = [
    getStatusClass(),
    showWiggle && state.status === 'caught' ? styles.optimisticPending : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <div className={styles.charizardContainer}>
        {errorNotice && (
          <p className={styles.errorToast} role="alert">
            Something went wrong! Please try again.
          </p>
        )}
        {shouldShowSpinner ? (
          <div className={styles.loadingState} role="status" aria-live="polite">
            <Spinner />
            {subtext && <p className={styles.syncMessage}>{subtext}</p>}
          </div>
        ) : (
          <>
            <Sprite state={state} showWiggle={showWiggle} />
            <div className={statusClassName}>
              {statusDisplay ? (
                <>
                  <span className={styles.statusLabel}>{statusDisplay.label}</span>
                  <span className={styles.statusMessage}>{statusDisplay.message}</span>
                </>
              ) : (
                getStatusText()
              )}
            </div>
            {subtext && <p className={styles.syncMessage}>{subtext}</p>}
          </>
        )}
      </div>

      <Buttons
        onThrowPokeball={onThrowPokeball}
        onThrowMasterball={onThrowMasterball}
        disabled={shouldDisable}
        resetDisabled={resetDisabled ?? state.status === 'catching'}
        additionalControl={additionalControl}
        handleReset={handleReset}
        status={state.status}
      />
    </>
  );
}
