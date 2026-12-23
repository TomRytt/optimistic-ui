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
  syncNotice?: string; // אופציונלי: רק להודעת סנכרון/mismatch מפורשת (למשל בדמו 3)
}

export function DemoUI({
  state,
  onThrowPokeball,
  onThrowMasterball,
  handleReset,
  showSpinner = false,
  showWiggle = false,
  disableWhenNotIdle = false,
  syncNotice,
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
    state.status === 'catching' ? (state.syncMessage ?? 'Syncing with server...') : syncNotice;

  return (
    <>
      <div className={styles.charizardContainer}>
        {!shouldShowSpinner ? (
          <>
            <Sprite state={state} showWiggle={showWiggle} />
            <div className={getStatusClass()}>{getStatusText()}</div>
          </>
        ) : (
          <Spinner />
        )}

        {subtext && (
          <p
            style={{
              fontSize: '1rem',
              fontWeight: 600,
              lineHeight: 1.35,
              color: '#334155',
              backgroundColor: '#f1f5f9',
              padding: '0.4rem 0.9rem',
              borderRadius: '999px',
              marginTop: '0.75rem',
              marginBottom: 0,
            }}
          >
            {subtext}
          </p>
        )}
      </div>

      <Buttons
        onThrowPokeball={onThrowPokeball}
        onThrowMasterball={onThrowMasterball}
        disabled={shouldDisable}
        resetDisabled={state.status === 'catching'}
        handleReset={handleReset}
        status={state.status}
      />
    </>
  );
}
