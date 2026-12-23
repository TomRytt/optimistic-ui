import type { ReactNode } from 'react';
import { Status } from '../types';
import { DelaySelector } from './DelaySelector';
import styles from '../styles/charizard.module.css';

interface ButtonsProps {
  onThrowPokeball?: () => void;
  onThrowMasterball?: () => void;
  handleReset: () => void;
  disabled?: boolean;
  resetDisabled?: boolean;
  additionalControl?: ReactNode;
  status: Status;
}

export function Buttons({
  onThrowPokeball,
  onThrowMasterball,
  handleReset,
  disabled = false,
  resetDisabled,
  additionalControl,
  status,
}: ButtonsProps) {
  const showResetButton = status === 'caught' || status === 'escaped' || status === 'catching';
  const isResetDisabled = resetDisabled ?? status === 'catching';

  return (
    <>
      <div className={styles.buttons}>
        {onThrowPokeball && (
          <button
            className={`${styles.button} ${styles.pokeball}`}
            onClick={onThrowPokeball}
            disabled={disabled}
          >
            Throw Pokeball
          </button>
        )}

        {onThrowMasterball && (
          <button
            className={`${styles.button} ${styles.masterball}`}
            onClick={onThrowMasterball}
            disabled={disabled}
          >
            Throw Master Ball
          </button>
        )}
      </div>

      <div className={styles.resetContainer}>
        {showResetButton && (
          <button
            className={`${styles.button} ${styles.reset}`}
            onClick={handleReset}
            disabled={isResetDisabled}
          >
            Reset
          </button>
        )}

        <DelaySelector />
        {additionalControl}
      </div>
    </>
  );
}
