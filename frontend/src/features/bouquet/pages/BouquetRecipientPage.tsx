import * as React from 'react';
import { Link, useParams } from 'react-router-dom';
import { BouquetApiError, fetchSharedBouquet, isBouquetId, type SharedBouquet } from '../api/bouquetApi';
import BouquetCard from '../components/BouquetCard';
import BouquetPreview from '../components/BouquetPreview';
import LoveLetWordmark from '../components/LoveLetWordmark';
import '../styles/maker.css';

type RecipientState =
  | { status: 'loading' }
  | { status: 'ready'; bouquet: SharedBouquet }
  | { status: 'invalid' }
  | { status: 'not-found' }
  | { status: 'error'; message: string };

export default function BouquetRecipientPage() {
  const { id = '' } = useParams();
  const [state, setState] = React.useState<RecipientState>({ status: 'loading' });
  const [attempt, setAttempt] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;
    if (!isBouquetId(id)) {
      setState({ status: 'invalid' });
      return;
    }
    setState({ status: 'loading' });
    fetchSharedBouquet(id)
      .then((bouquet) => {
        if (!cancelled) setState({ status: 'ready', bouquet });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        if (error instanceof BouquetApiError && error.kind === 'not-found') {
          setState({ status: 'not-found' });
          return;
        }
        if (error instanceof BouquetApiError && error.kind === 'invalid') {
          setState({ status: 'invalid' });
          return;
        }
        setState({
          status: 'error',
          message: error instanceof Error ? error.message : 'The bouquet could not be loaded.',
        });
      });
    return () => {
      cancelled = true;
    };
  }, [id, attempt]);

  return (
    <div className="maker-page maker-recipient">
      <header className="maker-header">
        <LoveLetWordmark />
      </header>

      {state.status === 'loading' ? <p className="maker-status">Opening this bouquet…</p> : null}

      {state.status === 'invalid' ? (
        <section className="maker-section">
          <h1>This bouquet link is not valid</h1>
          <p>Check the address, or make a bouquet of your own.</p>
        </section>
      ) : null}

      {state.status === 'not-found' ? (
        <section className="maker-section">
          <h1>This bouquet could not be found</h1>
          <p>The link may be incomplete, or the bouquet may no longer be available.</p>
        </section>
      ) : null}

      {state.status === 'error' ? (
        <section className="maker-section">
          <h1>This bouquet could not be loaded</h1>
          <p>{state.message}</p>
          <button type="button" className="maker-primary" onClick={() => setAttempt((value) => value + 1)}>
            Retry
          </button>
        </section>
      ) : null}

      {state.status === 'ready' ? (
        <section className="maker-section">
          <h1>I made this bouquet for you</h1>
          <BouquetPreview
            flowers={state.bouquet.flowers}
            seed={state.bouquet.seed}
            greenery={state.bouquet.greenery}
            layoutVersion={state.bouquet.layoutVersion}
          />
          <BouquetCard
            recipient={state.bouquet.recipient}
            message={state.bouquet.message}
            sender={state.bouquet.sender}
          />
        </section>
      ) : null}

      <p className="maker-make-own">
        <Link to="/bouquet">Make your own</Link>
      </p>
    </div>
  );
}
