interface IncreaseButtonProps {
  onClick: () => void;
}

export function IncreaseButton({ onClick }: IncreaseButtonProps) {
  return (
    <button type="button" onClick={onClick}>
      +
    </button>
  );
}
