const steps = [
  ["01", "Map your workload", "Describe the models, request volume, and work each one handles."],
  ["02", "See the real cost", "Get a clear monthly baseline with the assumptions shown."],
  ["03", "Find room to save", "Compare practical changes while keeping your quality needs in view."],
];

export default function Home() {
  return (
    <main>
      <nav className="topbar" aria-label="Main navigation">
        <a className="brand" href="#top" aria-label="TokenPilot home">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>TokenPilot</span>
        </a>
        <span className="nav-note">LLM spend, made understandable</span>
        <a className="nav-link" href="#calculator">Explore the calculator <span aria-hidden="true">↗</span></a>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><span className="status-dot" /> A clearer view of your AI bill</p>
          <h1>Make every token<br /><span>work smarter.</span></h1>
          <p className="hero-description">
            Find where your LLM spend goes and explore ways to bring it down without losing sight of quality.
          </p>
          <a className="primary-button" href="#calculator">Estimate your LLM costs <span aria-hidden="true">→</span></a>
          <p className="hero-footnote">Free to explore · No account required</p>
        </div>

        <div className="preview" aria-label="Preview of a future cost report">
          <div className="preview-top">
            <div><span className="preview-label">WORKLOAD SNAPSHOT</span><p>Monthly overview</p></div>
            <span className="preview-chip">Preview</span>
          </div>
          <div className="preview-number"><span>Current estimated spend</span><strong>—</strong><small>Connect a workload to see your estimate</small></div>
          <div className="preview-chart" aria-hidden="true">
            <div className="chart-grid"><span /><span /><span /><span /></div>
            <svg viewBox="0 0 440 130" role="img" aria-label="Illustrative empty cost chart">
              <path className="chart-fill" d="M4 110 C42 100 48 70 86 77 S130 102 163 67 S214 80 245 47 S288 75 319 37 S365 58 436 12 L436 130 L4 130Z" />
              <path d="M4 110 C42 100 48 70 86 77 S130 102 163 67 S214 80 245 47 S288 75 319 37 S365 58 436 12" />
            </svg>
          </div>
          <div className="preview-legend"><span><i className="legend-current" /> Current</span><span><i className="legend-optimized" /> Optimized</span></div>
          <div className="preview-note"><span className="sparkle">✳</span><span>Your report will show estimates with the assumptions behind them.</span></div>
        </div>
      </section>

      <section className="how-section" aria-labelledby="how-heading">
        <div className="section-heading"><p className="eyebrow">A practical starting point</p><h2 id="how-heading">Understand the spend.<br />Choose what to improve.</h2></div>
        <div className="steps">{steps.map(([number, title, description]) => <article className="step" key={number}>
          <span className="step-number">{number}</span><h3>{title}</h3><p>{description}</p>
        </article>)}</div>
      </section>

      <section className="calculator-placeholder" id="calculator">
        <div className="placeholder-icon" aria-hidden="true">⌁</div>
        <div><p className="eyebrow">Coming together</p><h2>Your workload calculator starts here.</h2><p>We’re building a transparent estimate from your real workload details. No made-up savings, and no hidden assumptions.</p></div>
        <span className="building-badge"><span className="status-dot" /> In progress</span>
      </section>
      <footer><a className="brand" href="#top"><span className="brand-mark" aria-hidden="true">T</span><span>TokenPilot</span></a><span>Clear estimates. Better decisions.</span></footer>
    </main>
  );
}
