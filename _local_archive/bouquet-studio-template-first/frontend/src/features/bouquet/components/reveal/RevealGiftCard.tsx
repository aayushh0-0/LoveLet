import * as React from 'react';

export interface RevealGiftCardProps {
  recipientName: string;
  senderName: string;
  message: string;
  open: boolean;
  reducedMotion: boolean;
  onOpen: () => void;
  onClose: () => void;
}

const RevealGiftCard = React.forwardRef<HTMLDivElement, RevealGiftCardProps>(function RevealGiftCard(
  { recipientName, senderName, message, open, reducedMotion, onOpen, onClose },
  ref
) {
  const openButtonRef = React.useRef<HTMLButtonElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);
  const hasCopy = Boolean(recipientName || senderName || message);

  React.useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus();
    }
  }, [open]);

  return (
    <div ref={ref} className={`reveal-gift ${open ? 'is-open' : ''} ${reducedMotion ? 'is-reduced' : ''}`}>
      <div className="reveal-envelope" data-reveal-layer="envelope" data-testid="reveal-envelope">
        <div className="reveal-envelope-back" aria-hidden="true" />
        <div className="reveal-envelope-pocket">
          <article className="reveal-card" data-reveal-layer="card" aria-hidden="true" />
        </div>
        <div className="reveal-envelope-front" aria-hidden="true" />
        <div className="reveal-envelope-flap" data-reveal-layer="flap" aria-hidden="true" />
      </div>
      {!open && (
        <button
          ref={openButtonRef}
          type="button"
          className="reveal-open-card"
          data-testid="reveal-open-card"
          onClick={onOpen}
        >
          Open your card
        </button>
      )}

      {open && (
        <div className="reveal-card-stage">
          <article className="reveal-card is-front" data-testid="bouquet-reveal-message">
            <button
              ref={closeButtonRef}
              type="button"
              className="reveal-card-close"
              onClick={onClose}
            >
              Close card
            </button>
            {recipientName ? <p className="reveal-card-to">{recipientName}</p> : null}
            {message ? (
              <p className="reveal-card-body">{message}</p>
            ) : hasCopy ? null : (
              <p className="reveal-card-body">A bouquet, wrapped and ready to give.</p>
            )}
            {senderName ? <p className="reveal-card-from">From {senderName}</p> : null}
          </article>
        </div>
      )}

      <div className="sr-only" aria-live="polite">
        {open
          ? [recipientName, message, senderName ? `From ${senderName}` : ''].filter(Boolean).join('. ')
          : 'The bouquet is ready. Open your card to read the message.'}
      </div>
    </div>
  );
});

export default RevealGiftCard;
