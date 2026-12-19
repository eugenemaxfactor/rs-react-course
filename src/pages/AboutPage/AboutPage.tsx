export default function AboutPage() {
  return (
    <section className="about-page" aria-labelledby="about-heading">
      <h2 id="about-heading">About</h2>

      <p>
        Character Catalog is a single-page application built with React and TypeScript for the RS
        School React course, powered by the Rick &amp; Morty API.
      </p>

      <h3>Features</h3>
      <ul>
        <li>Client-side routing with nested layouts and a 404 fallback</li>
        <li>URL-synced search and pagination</li>
        <li>Master-detail character view via Outlet</li>
      </ul>

      <h3>Project Info</h3>
      <dl>
        <dt>Author</dt>
        <dd>Eugene Pivovarov</dd>

        <dt>GitHub</dt>
        <dd>
          <a href="https://github.com/eugenemaxfactor" target="_blank" rel="noreferrer">
            eugenemaxfactor
          </a>
        </dd>

        <dt>Course</dt>
        <dd>
          <a href="https://rs.school/react/" target="_blank" rel="noreferrer">
            RS School React Course
          </a>
        </dd>
      </dl>
    </section>
  );
}
