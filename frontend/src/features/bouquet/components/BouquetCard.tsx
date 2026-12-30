interface BouquetCardProps {
  recipient: string;
  message: string;
  sender: string;
  live?: boolean;
}

export default function BouquetCard({ recipient, message, sender, live = false }: BouquetCardProps) {
  const hasRecipient = recipient.trim().length > 0;
  const hasMessage = message.trim().length > 0;
  const hasSender = sender.trim().length > 0;

  if (!live && !hasRecipient && !hasMessage && !hasSender) {
    return null;
  }

  return (
    <article className="maker-card" aria-label="Bouquet card">
      {hasRecipient ? <p className="maker-card-recipient">Dear {recipient},</p> : live ? <p className="maker-card-recipient">Dear</p> : null}
      {hasMessage ? <p className="maker-card-message">{message}</p> : null}
      {hasSender ? (
        <p className="maker-card-sender">
          Sincerely,
          <span>{sender}</span>
        </p>
      ) : live ? (
        <p className="maker-card-sender">Sincerely,</p>
      ) : null}
    </article>
  );
}
