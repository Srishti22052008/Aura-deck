import type { Deck } from '../types/aura';

interface SavedDecksModalProps {
  isOpen: boolean;
  decks: Deck[];
  onClose: () => void;
  onOpenDeck: (deck: Deck) => void;
  onDeleteDeck: (id: string) => void;
}

export function SavedDecksModal({
  isOpen,
  decks,
  onClose,
  onOpenDeck,
  onDeleteDeck,
}: SavedDecksModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Decks"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="mb-1.5 flex items-center justify-between">
          <h2 className="font-display text-[19px] font-bold">Saved Decks</h2>
          <button
            type="button"
            className="icon-circle-btn h-9 w-9"
            aria-label="Close Saved Decks"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <p className="mb-2.5 text-[12.5px] text-[var(--ink-muted)]">
          Stored locally in your browser.
        </p>

        {decks.length === 0 ? (
          <p className="py-3 text-[13.5px] text-[var(--ink-muted)]">
            No saved decks yet. Generate a Reel and tap Save!
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {decks.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between gap-2.5 rounded-2xl border border-[var(--outline)] bg-[var(--surface-elevated)] p-3"
              >
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => onOpenDeck(d)}
                >
                  <div className="truncate text-[14.5px] font-bold">{d.topicTitle}</div>
                  <div className="font-mono-aura text-[11px] text-[var(--cyan)]">
                    {(d.cards || []).length} cards · {d.languageMode || 'ENGLISH'}
                  </div>
                </button>
                <button
                  type="button"
                  className="mini-action-btn text-[var(--coral)]"
                  aria-label={`Delete "${d.topicTitle}"`}
                  onClick={() => onDeleteDeck(d.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
