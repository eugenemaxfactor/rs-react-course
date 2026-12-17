import { Link } from 'react-router';

export default function CharactersPage() {
  return (
    <section>
      <h3>Character list</h3>

      <ul>
        <li>
          <Link to="1?page=1&search=rick">Open character 1</Link>
        </li>

        <li>
          <Link to="2?page=1&search=rick">Open character 2</Link>
        </li>
      </ul>
    </section>
  );
}
