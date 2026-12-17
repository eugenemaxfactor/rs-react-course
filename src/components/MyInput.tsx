interface MyInputProps {
  id: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function MyInput({ id, type, value, onChange }: MyInputProps) {
  return <input id={id} type={type} value={value} onChange={onChange} />;
}
