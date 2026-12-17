import { Link, useParams } from 'react-router';

export default function CharacterDetailsPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <aside>
      <h3>Character details</h3>

      <p>Selected character ID: {id}</p>

      <Link to="/characters?page=1">Close details</Link>
    </aside>
  );
}
