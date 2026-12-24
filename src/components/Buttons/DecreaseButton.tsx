interface DecreaseButtonProps {
  onClick: () => void;
}

export function DecreaseButton({ onClick }: DecreaseButtonProps) {
  return (
    <button type="button" onClick={onClick}>
      -
    </button>
  );
}
