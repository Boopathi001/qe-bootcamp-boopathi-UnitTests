export default function About() {
  return (
    <div data-testid="about-page">
      <section className="hero">
        <h1>About ShopNest</h1>
        <p>
          A reference e-commerce application built by SpurQLabs to practice and demonstrate quality
          engineering &mdash; unit testing, API testing, and UI automation &mdash; against real, working
          application code instead of static mock-ups.
        </p>
      </section>

      <div className="about-grid">
        <section className="about-card">
          <h3>Why ShopNest exists</h3>
          <p>
            Most demo sites used for QA training are either read-only or too simple to exercise real
            testing scenarios. ShopNest is a small but complete online store &mdash; product catalog,
            accounts, cart, and checkout &mdash; backed by a real REST API, so every test you write
            exercises genuine application behavior.
          </p>
        </section>

        <section className="about-card">
          <h3>Built for testing practice</h3>
          <ul>
            <li>Unit tests against cart, pricing, and discount logic</li>
            <li>API integration tests against REST endpoints (products, auth, cart, checkout)</li>
            <li>End-to-end UI automation across sign up, login, browse, and checkout flows</li>
            <li>Stable <code>data-testid</code> attributes on every interactive element for reliable locators</li>
          </ul>
        </section>

        <section className="about-card">
          <h3>About SpurQLabs</h3>
          <p>
            SpurQLabs builds exceptional QA teams and tooling that help product companies ship faster with
            confidence &mdash; functional testing, test automation, performance testing, and specialized QA
            consulting. ShopNest is maintained as an internal reference application for that work.
          </p>
        </section>
      </div>
    </div>
  );
}
