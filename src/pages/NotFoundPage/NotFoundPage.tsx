import { ButtonLink } from '../../components/ButtonLink/ButtonLink';

export default function NotFoundPage() {
  return (
    <div>
      <h2>404</h2>
      <p>The page not found</p>
      <ButtonLink to="/characters">Back to characters</ButtonLink>
    </div>
  );
}
