import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div>
      <h2>404</h2>
      <p>The page not found</p>
      <Link to="/characters">Back to characters</Link>
    </div>
  );
}
