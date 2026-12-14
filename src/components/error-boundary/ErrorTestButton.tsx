import { useState } from 'react';
import './ErrorTestButton.css';

export function ErrorTestButton() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Тестовая ошибка Error Boundary');
  }

  return (
    <button className="error-test-button" type="button" onClick={() => setShouldThrow(true)}>
      Проверить Error Boundary
    </button>
  );
}
