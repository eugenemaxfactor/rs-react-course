interface MyButtonProps {
  type?: 'button' | 'submit' | 'reset';
  title: string;
  onClick?: () => void;
}

export function MyButton({ type, title, onClick }: MyButtonProps) {
  return (
    <button type={type} onClick={onClick}>
      {title}
    </button>
  );
}
