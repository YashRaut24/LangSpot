import "./SamplePrompts.css";

const SAMPLES = [
  {
    label: "English",
    text: "Machine learning helps computers recognize patterns in human language.",
  },
  {
    label: "French",
    text: "Bonjour, comment allez-vous aujourd'hui ? J'apprends la programmation.",
  },
  {
    label: "Spanish",
    text: "Hola, me gusta mucho aprender sobre inteligencia artificial y tecnología.",
  },
  {
    label: "German",
    text: "Guten Tag, das Wetter ist heute sehr schön und wir gehen spazieren.",
  },
  {
    label: "Danish",
    text: "Det er et britisk videnskabeligt tidsskrift, der blev udgivet første gang.",
  },
  {
    label: "Turkish",
    text: "Bugün hava çok güzel, parkta yürüyüş yapmak istiyorum.",
  },
];

function SamplePrompts({ onSelect }) {
  return (
    <div className="sample-prompts">
      <span className="sample-label">Try a sample:</span>
      <div className="sample-list">
        {SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            className="sample-chip"
            onClick={() => onSelect(sample.text)}
          >
            {sample.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default SamplePrompts;
