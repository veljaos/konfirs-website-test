/** A choice of the reader's own, which nothing depends on: the newsletter. */
export function ConsentCheckbox({ id, label, name }: { id: string; label: string; name: string }) {
  return (
    <div className="flex items-start gap-3">
      <input
        id={id}
        name={name}
        type="checkbox"
        className="border-border-control mt-1 size-5 shrink-0 rounded-[4px] border accent-[var(--accent)]"
      />
      <label htmlFor={id} className="text-sm">
        {label}
      </label>
    </div>
  );
}
