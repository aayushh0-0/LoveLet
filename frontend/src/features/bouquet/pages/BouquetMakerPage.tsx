import * as React from 'react';
import { BLOOMS, MAX_BLOOMS, MIN_BLOOMS, type BloomId } from '../data/blooms';
import { GREENERY_BY_ID } from '../data/greenery';
import {
  countGraphemes,
  MESSAGE_CHAR_LIMIT,
  RECIPIENT_NAME_CHAR_LIMIT,
  SENDER_NAME_CHAR_LIMIT,
} from '../data/textLimits';
import { createSharedBouquet } from '../api/bouquetApi';
import BouquetCard from '../components/BouquetCard';
import BouquetPreview from '../components/BouquetPreview';
import Bloom from '../components/Bloom';
import LoveLetWordmark from '../components/LoveLetWordmark';
import StepIndicator from '../components/StepIndicator';
import { useMakerStore } from '../store/makerStore';
import '../styles/maker.css';

function bloomCount(flowers: BloomId[], id: BloomId): number {
  return flowers.filter((flower) => flower === id).length;
}

export default function BouquetMakerPage() {
  const hydrated = useMakerStore((state) => state.hydrated);
  const hydrate = useMakerStore((state) => state.hydrate);
  const step = useMakerStore((state) => state.step);
  const flowers = useMakerStore((state) => state.flowers);
  const greenery = useMakerStore((state) => state.greenery);
  const seed = useMakerStore((state) => state.seed);
  const layoutVersion = useMakerStore((state) => state.layoutVersion);
  const recipient = useMakerStore((state) => state.recipient);
  const message = useMakerStore((state) => state.message);
  const sender = useMakerStore((state) => state.sender);
  const sharedId = useMakerStore((state) => state.sharedId);
  const storageWarning = useMakerStore((state) => state.storageWarning);
  const addFlower = useMakerStore((state) => state.addFlower);
  const removeFlower = useMakerStore((state) => state.removeFlower);
  const clearFlowers = useMakerStore((state) => state.clearFlowers);
  const goNext = useMakerStore((state) => state.goNext);
  const goBack = useMakerStore((state) => state.goBack);
  const setStep = useMakerStore((state) => state.setStep);
  const newArrangement = useMakerStore((state) => state.newArrangement);
  const cycleGreenery = useMakerStore((state) => state.cycleGreenery);
  const setRecipient = useMakerStore((state) => state.setRecipient);
  const setMessage = useMakerStore((state) => state.setMessage);
  const setSender = useMakerStore((state) => state.setSender);
  const markShared = useMakerStore((state) => state.markShared);
  const resetDraft = useMakerStore((state) => state.resetDraft);

  const [openDetails, setOpenDetails] = React.useState<BloomId | null>(null);
  const [saving, setSaving] = React.useState(false);
  const [shareError, setShareError] = React.useState<string | null>(null);
  const [shareUrl, setShareUrl] = React.useState<string | null>(null);
  const [copyMessage, setCopyMessage] = React.useState('');
  const linkFieldRef = React.useRef<HTMLInputElement>(null);

  if (!hydrated) {
    hydrate();
  }

  const atMax = flowers.length >= MAX_BLOOMS;
  const canContinue = flowers.length >= MIN_BLOOMS && flowers.length <= MAX_BLOOMS;
  const details = BLOOMS.find((bloom) => bloom.id === openDetails) ?? null;

  async function handleCreateLink() {
    if (saving) return;
    setSaving(true);
    setShareError(null);
    setCopyMessage('');
    try {
      const id = await createSharedBouquet({
        version: 1,
        step,
        flowers,
        greenery,
        seed,
        layoutVersion,
        recipient,
        message,
        sender,
        sharedId,
      });
      markShared(id);
      setShareUrl(`${window.location.origin}/bouquet/${id}`);
    } catch (error) {
      setShareError(error instanceof Error ? error.message : 'The bouquet could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyMessage('Link copied.');
    } catch {
      linkFieldRef.current?.focus();
      linkFieldRef.current?.select();
      setCopyMessage('Copy the selected link.');
    }
  }

  if (!hydrated) {
    return (
      <div className="maker-page">
        <p className="maker-status">Loading your bouquet…</p>
      </div>
    );
  }

  return (
    <div className="maker-page">
      <header className="maker-header">
        <LoveLetWordmark />
        <StepIndicator step={step} />
      </header>

      {storageWarning ? <p className="maker-warning">{storageWarning}</p> : null}

      {step === 'blooms' && (
        <section className="maker-section" aria-labelledby="pick-blooms-heading">
          <h1 id="pick-blooms-heading">Pick 6 to 10 blooms</h1>
          <p className="maker-live" aria-live="polite">
            {flowers.length} of {MAX_BLOOMS} blooms selected
          </p>
          <div className="maker-grid">
            {BLOOMS.map((bloom) => {
              const quantity = bloomCount(flowers, bloom.id);
              return (
                <article
                  key={bloom.id}
                  className="maker-flower-card"
                  onMouseEnter={() => setOpenDetails(bloom.id)}
                  onMouseLeave={() => setOpenDetails((current) => (current === bloom.id ? null : current))}
                >
                  <button
                    type="button"
                    className="maker-flower-add"
                    onClick={() => addFlower(bloom.id)}
                    onFocus={() => setOpenDetails(bloom.id)}
                    onBlur={() => setOpenDetails((current) => (current === bloom.id ? null : current))}
                    disabled={atMax}
                    aria-label={`Add ${bloom.name}`}
                  >
                    <Bloom flowerId={bloom.id} />
                    <span className="maker-flower-name">{bloom.name}</span>
                    {quantity > 0 ? <span className="maker-qty">{quantity}</span> : null}
                  </button>
                  <div className="maker-flower-tools">
                    <button
                      type="button"
                      className="maker-icon-btn"
                      aria-label={`Remove one ${bloom.name}`}
                      onClick={() => removeFlower(bloom.id)}
                      disabled={quantity === 0}
                    >
                      −
                    </button>
                    <button
                      type="button"
                      className="maker-icon-btn"
                      aria-label={`${bloom.name} details`}
                      aria-expanded={openDetails === bloom.id}
                      onClick={() => setOpenDetails((current) => (current === bloom.id ? null : bloom.id))}
                    >
                      i
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {details ? (
            <aside className="maker-details" role="status">
              <strong>{details.name}</strong>
              <span>{details.meaning}</span>
              {details.birthMonth ? <span>Birth month: {details.birthMonth}</span> : null}
            </aside>
          ) : null}

          <div className="maker-tray">
            <p>
              {flowers.length} of {MAX_BLOOMS}
            </p>
            <ul>
              {flowers.map((flower, index) => (
                <li key={`${flower}-${index}`}>
                  <Bloom flowerId={flower} />
                </li>
              ))}
            </ul>
            <button type="button" className="maker-text-btn" onClick={clearFlowers} disabled={flowers.length === 0}>
              Clear all
            </button>
          </div>

          {atMax ? <p className="maker-hint">You have picked 10 blooms. Remove one to add another.</p> : null}
          {!canContinue ? <p className="maker-hint">Pick at least 6 blooms to continue.</p> : null}
        </section>
      )}

      {step === 'arrange' && (
        <section className="maker-section" aria-labelledby="arrange-heading">
          <h1 id="arrange-heading">Arrange your bouquet</h1>
          <BouquetPreview flowers={flowers} seed={seed} greenery={greenery} layoutVersion={layoutVersion} />
          <p className="maker-greenery-name">{GREENERY_BY_ID[greenery].name}</p>
          <div className="maker-arrange-actions">
            <button type="button" className="maker-primary" onClick={newArrangement}>
              Try a new arrangement
            </button>
            <button type="button" className="maker-secondary" onClick={cycleGreenery}>
              Change greenery
            </button>
            <button type="button" className="maker-text-btn" onClick={() => setStep('blooms')}>
              Edit blooms
            </button>
          </div>
        </section>
      )}

      {step === 'card' && (
        <section className="maker-section maker-card-step" aria-labelledby="card-heading">
          <h1 id="card-heading">Write the card</h1>
          <div className="maker-card-layout">
            <form className="maker-form" onSubmit={(event) => event.preventDefault()}>
              <label>
                Recipient
                <input
                  value={recipient}
                  onChange={(event) => setRecipient(event.target.value)}
                  maxLength={RECIPIENT_NAME_CHAR_LIMIT * 2}
                  autoComplete="off"
                />
                <span>
                  {countGraphemes(recipient)} of {RECIPIENT_NAME_CHAR_LIMIT}
                </span>
              </label>
              <label>
                Message
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  rows={6}
                />
                <span aria-live="polite">
                  {countGraphemes(message)} of {MESSAGE_CHAR_LIMIT}
                </span>
              </label>
              <label>
                Sender
                <input
                  value={sender}
                  onChange={(event) => setSender(event.target.value)}
                  autoComplete="off"
                />
                <span>
                  {countGraphemes(sender)} of {SENDER_NAME_CHAR_LIMIT}
                </span>
              </label>
            </form>
            <BouquetCard recipient={recipient} message={message} sender={sender} live />
          </div>
        </section>
      )}

      {step === 'preview' && (
        <section className="maker-section" aria-labelledby="preview-heading">
          <h1 id="preview-heading">Your bouquet</h1>
          <BouquetPreview flowers={flowers} seed={seed} greenery={greenery} layoutVersion={layoutVersion} />
          <BouquetCard recipient={recipient} message={message} sender={sender} />
          {sharedId ? (
            <p className="maker-hint">
              Editing after sharing creates a new link. The earlier link stays the same.
            </p>
          ) : null}
          {shareUrl ? (
            <div className="maker-share-result">
              <label>
                Your bouquet link
                <input ref={linkFieldRef} value={shareUrl} readOnly />
              </label>
              <button type="button" className="maker-secondary" onClick={handleCopy}>
                Copy link
              </button>
              <p className="maker-live" aria-live="polite">
                {copyMessage}
              </p>
              <button type="button" className="maker-text-btn" onClick={resetDraft}>
                Make another
              </button>
            </div>
          ) : (
            <div className="maker-arrange-actions">
              <button type="button" className="maker-secondary" onClick={() => setStep('card')}>
                Edit
              </button>
              <button type="button" className="maker-primary" onClick={handleCreateLink} disabled={saving}>
                {saving ? 'Creating link…' : shareError ? 'Retry' : 'Create link'}
              </button>
            </div>
          )}
          {shareError ? (
            <p className="maker-warning" role="alert">
              {shareError}
            </p>
          ) : null}
        </section>
      )}

      <footer className="maker-nav">
        <button type="button" className="maker-secondary" onClick={goBack} disabled={step === 'blooms'}>
          Back
        </button>
        {step !== 'preview' ? (
          <button
            type="button"
            className="maker-primary"
            onClick={goNext}
            disabled={step === 'blooms' && !canContinue}
          >
            Next
          </button>
        ) : (
          <span />
        )}
      </footer>
    </div>
  );
}
