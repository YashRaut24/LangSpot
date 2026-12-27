import "./SamplePrompts.css";

const SAMPLES = [
  {
    code: "EN",
    label: "English",
    text: "Language opens doors to new stories, people, and ideas around the world.",
  },
  {
    code: "FR",
    label: "French",
    text: "Bonjour, comment allez-vous aujourd'hui ? J'aime beaucoup voyager.",
  },
  {
    code: "ES",
    label: "Spanish",
    text: "Hola, me gusta mucho aprender cosas nuevas y conocer otras culturas.",
  },
  {
    code: "DE",
    label: "German",
    text: "Guten Tag, das Wetter ist heute sehr schön und wir gehen spazieren.",
  },
  {
    code: "DA",
    label: "Danish",
    text: "Det er et britisk videnskabeligt tidsskrift, der blev udgivet første gang.",
  },
  {
    code: "TR",
    label: "Turkish",
    text: "Bugün hava çok güzel, parkta yürüyüş yapmak istiyorum.",
  },
  {
    code: "MX",
    label: "Mixed",
    text: "Hello my friends, it is great to see you today.\nHola a todos, estoy muy feliz de estar aqui.\nBonjour, comment allez-vous aujourd'hui ?",
  }
];

function SamplePrompts({ onSelect }) {
  return (
    <div className="sample-prompts">
      <span className="sample-label">Try a quick sample</span>
      <div className="sample-list">
        {SAMPLES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            className="sample-chip"
            onClick={() => onSelect(sample.text)}
          >
            <span className="sample-code">{sample.code}</span>
            <span>{sample.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default SamplePrompts;
