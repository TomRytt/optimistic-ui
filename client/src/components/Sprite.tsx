import { CatchState } from '../types';
import styles from '../styles/charizard.module.css';
import charizardImg from '../assets/charizard.png';
import zubatImg from '../assets/zubat.png';
import pokeballImg from '../assets/pokeball.png';
import masterballImg from '../assets/masterball.png';

interface SpriteProps {
  state: CatchState;
  showWiggle?: boolean;
}

const pokemonBadgeStyle = {
  position: 'absolute' as const,
  right: '-12px',
  bottom: '-8px',
  width: '72px',
  height: '72px',
  objectFit: 'contain' as const,
  background: '#ffffff',
  borderRadius: '999px',
  padding: '6px',
  border: '2px solid #cbd5e1',
  boxShadow: '0 6px 16px rgba(15, 23, 42, 0.16)',
};

export function Sprite({ state, showWiggle = false }: SpriteProps) {
  const isZubat = state.pokemon === 'zubat';
  const caughtPokemonImg = isZubat ? zubatImg : charizardImg;
  const isCatching = state.status === 'catching';
  const isCaught = state.status === 'caught';

  const getSpriteImage = () => {
    if (isCatching && state.currentBall) {
      return state.currentBall === 'pokeball' ? pokeballImg : masterballImg;
    }

    if (isCaught && state.caughtWithBall) {
      return state.caughtWithBall === 'pokeball' ? pokeballImg : masterballImg;
    }

    return caughtPokemonImg;
  };

  const getAnimationClass = () => {
    if (!showWiggle || (!isCatching && !isCaught)) return '';
    const ball = isCatching ? state.currentBall : state.caughtWithBall;
    if (ball === 'pokeball') return styles.wiggle || '';
    if (ball === 'masterball') return styles.masterPulse || '';
    return '';
  };

  return (
    <div className={styles.spriteContainer} style={{ position: 'relative' }}>
      <img
        src={getSpriteImage()}
        alt={isZubat ? 'Zubat' : 'Charizard'}
        className={`${styles.sprite} ${getAnimationClass()}`}
      />

      {(isCatching || isCaught) && (
        <img
          src={caughtPokemonImg}
          alt={isZubat ? 'Zubat revealed' : 'Charizard revealed'}
          style={{
            ...pokemonBadgeStyle,
            borderColor: isZubat ? '#cbd5e1' : '#f59e0b',
          }}
        />
      )}
    </div>
  );
}
