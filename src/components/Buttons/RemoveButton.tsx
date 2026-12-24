interface RemoveButtonProps {
  onClick: () => void;
}

export function RemoveButton({ onClick }: RemoveButtonProps) {
  return (
    <button type="button" onClick={onClick}>
      Remove
    </button>
  );
}
