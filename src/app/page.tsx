import Link from "next/link";

const steps = [
  { number: "01", title: "Describe your usage", text: "Enter request volume, average tokens, and task requirements manually or with optional AI intake." },
  { number: "02", title: "Set your quality needs", text: "Choose a model and describe the quality floor and request shares behind your estimate." },
  { number: "03", title: "Review the estimate", text: "Compare monthly costs, suitable models, and the assumptions behind each optimization." },
];

const capabilities = [
  "Multi-provider comparison",
  "Prompt caching",
  "Batch processing",
  "Intelligent model routing estimates",
  "Transparent pricing",
  "Quality-aware recommendations",
  "Annual savings estimates",
  "AI-powered workload intake",
];

const heroProviders = [
  { name: "OpenAI", className: "provider-logo-openai", position: "provider-float-one" },
  { name: "Anthropic", className: "provider-logo-anthropic", position: "provider-float-two" },
  { name: "Google Gemini", className: "provider-logo-gemini", position: "provider-float-three" },
  { name: "DeepSeek", className: "provider-logo-deepseek", position: "provider-float-four" },
  { name: "Mistral", className: "provider-logo-mistral", position: "provider-float-five" },
  { name: "Together AI", className: "provider-logo-together", position: "provider-float-six" },
];

export default function Home() {
  return (
    <main className="landing-page" id="top">
      <header className="landing-header">
        <Link className="brand" href="/" aria-label="TokenPilot home">
          <span className="brand-mark" aria-hidden="true">T</span>
          <span>TokenPilot</span>
        </Link>
        <nav className="landing-segment-nav" aria-label="Main navigation">
          <a className="active" href="#top" aria-current="page">Overview</a>
          <a href="#how-it-works">How it works</a>
          <Link href="/app">Cost planner</Link>
        </nav>
        <div className="landing-nav-actions">
          <span>No account required</span>
          <Link className="button button-small button-dark" href="/app">Open planner <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="hero-provider-field" role="group" aria-label="Providers represented in the TokenPilot model catalogue">
          {heroProviders.map((provider) => (
            <div className={`provider-float-card ${provider.position}`} key={provider.name}>
              <span className={`provider-logo-mark ${provider.className}`} aria-hidden="true" />
              <span>{provider.name}</span>
            </div>
          ))}
        </div>
        <div className="landing-hero-copy">
          <p className="hero-announcement"><span className="status-dot" /> Free, transparent LLM cost planning</p>
          <h1><span className="hero-headline-green">Reduce Your AI Costs</span><span className="hero-headline-black">Without Compromising Quality</span></h1>
          <p className="landing-lede">
            Compare leading AI models, discover optimization opportunities, and estimate your potential API cost savings.
          </p>
          <div className="landing-actions">
            <Link className="button button-dark hero-cta" href="/app">Start optimizing costs <span aria-hidden="true">→</span></Link>
          </div>
          <p className="landing-note">Estimates depend on your inputs. Savings are not guaranteed.</p>
        </div>
      </section>

      <div className="landing-feature-strip" role="region" aria-label="TokenPilot capabilities">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <ul className="marquee-sequence" aria-hidden={copy === 1 ? true : undefined} key={copy}>
              {capabilities.map((capability) => <li key={capability}><span className="marquee-check" aria-hidden="true">✓</span>{capability}</li>)}
            </ul>
          ))}
        </div>
      </div>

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
