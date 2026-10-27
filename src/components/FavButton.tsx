export function FavButton({ on, title, onToggle }: { on: boolean; title: string; onToggle: () => void }) {
  return (
    <button
      type="button"
      className={on ? 'fav fav--on' : 'fav'}
      aria-pressed={on}
      aria-label={`${on ? 'Remove' : 'Add'} ${title} ${on ? 'from' : 'to'} favorites`}
      onClick={onToggle}
    >
      <span aria-hidden="true">{on ? '★' : '☆'}</span>
    </button>
  );
}
