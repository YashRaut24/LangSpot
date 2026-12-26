import "./AboutPage.css";

const STEPS = [
  {
    number: "01",
    title: "Add your text",
    desc: "Type or paste a sentence, quote, or short paragraph in any supported language.",
  },
  {
    number: "02",
    title: "Tidy the clutter",
    desc: "Links, numbers, and stray symbols are brushed aside so only meaningful words remain.",
  },
  {
    number: "03",
    title: "Spot the match",
    desc: "LangSpot compares the words against patterns across 10 languages and highlights the closest fits.",
  },
];

const LANGUAGES = [
  { code: "EN", name: "English" },
  { code: "FR", name: "French" },
  { code: "ES", name: "Spanish" },
  { code: "PT", name: "Portuguese" },
  { code: "IT", name: "Italian" },
  { code: "SV", name: "Swedish" },
  { code: "NL", name: "Dutch" },
  { code: "TR", name: "Turkish" },
  { code: "DE", name: "German" },
  { code: "DA", name: "Danish" },
];

function AboutPage() {
  return (
    <div className="about-page">
      <section className="about-hero">
        <span className="page-pill">About LangSpot</span>
        <h1 className="page-title">Built for quick, everyday reading.</h1>
        <p className="about-lead">
          Ever run into a sentence and wonder what language it is? LangSpot gives you a fast, friendly answer in seconds — and remembers your past checks whenever you want to revisit them.
        </p>
      </section>

      <section className="about-section">
        <h2 className="section-heading">How it works</h2>
        <div className="steps-grid">
          {STEPS.map((step) => (
            <div key={step.number} className="step-card">
              <span className="step-num">{step.number}</span>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section">
        <h2 className="section-heading">Languages we recognize</h2>
        <div className="languages-grid">
          {LANGUAGES.map((lang) => (
            <div key={lang.code} className="lang-tile">
              <span className="lang-tile-code">{lang.code}</span>
              <span className="lang-tile-name">{lang.name}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
