import Link from "next/link";

const steps = [
  { number: "01", title: "Describe your usage", text: "Add request volume and average input and output tokens for each workload." },
  { number: "02", title: "Set the token rates", text: "Use a published preset as a starting point or enter your own rates." },
  { number: "03", title: "Review the estimate", text: "See the monthly baseline and the assumptions behind it." },
];

export default function Home() {
  return (
    <main className="landing-page" id="top">
      <header className="landing-header">
        <Link className="brand" href="/" aria-label="TokenPilot home">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>TokenPilot</span>
        </Link>
        <nav className="landing-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <Link className="button button-small button-dark" href="/app">Open cost planner <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <p className="eyebrow"><span className="status-dot" /> LLM cost planning</p>
          <h1>Know what your token usage may cost.</h1>
          <p className="landing-lede">
            Build a clear monthly baseline from your request volume, token usage, and model rates. Every assumption stays visible and editable.
          </p>
          <div className="landing-actions">
            <Link className="button button-dark" href="/app">Open the cost planner <span aria-hidden="true">→</span></Link>
            <a className="text-link" href="#how-it-works">See how it works</a>
          </div>
          <p className="landing-note">Free to explore · No account required</p>
        </div>

        <div className="landing-preview" aria-label="How a cost estimate is formed">
          <div className="preview-heading">
            <div><span className="subtle-label">COST PLANNING WORKSPACE</span><h2>From usage to baseline</h2></div>
            <span className="preview-status"><span className="status-dot" /> Manual inputs</span>
          </div>
          <div className="preview-flow">
            <div><span className="flow-index">01</span><strong>Monthly requests</strong><small>How often the model is called</small></div>
            <span className="flow-arrow" aria-hidden="true">↓</span>
            <div><span className="flow-index">02</span><strong>Tokens per request</strong><small>Input context and generated output</small></div>
            <span className="flow-arrow" aria-hidden="true">↓</span>
            <div><span className="flow-index">03</span><strong>Published or custom rates</strong><small>Separate prices for input and output</small></div>
          </div>
          <p className="preview-disclaimer">A baseline estimate is not a savings forecast. Results depend on the values you enter.</p>
        </div>
      </section>

      <section className="how-section" id="how-it-works" aria-labelledby="how-heading">
        <div className="section-heading">
          <p className="eyebrow">A practical starting point</p>
          <h2 id="how-heading">Make usage and cost easier to reason about.</h2>
        </div>
        <div className="steps">
          {steps.map((step) => (
            <article className="step" key={step.number}>
              <span className="step-number">{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-cta">
        <div><p className="eyebrow">Start with your workload</p><h2>Get a transparent cost baseline.</h2></div>
        <Link className="button button-dark" href="/app">Open cost planner <span aria-hidden="true">→</span></Link>
      </section>

      <footer className="landing-footer">
        <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">T</span><span>TokenPilot</span></Link>
        <span>Estimates based on your inputs and selected token rates.</span>
      </footer>
    </main>
  );
}
