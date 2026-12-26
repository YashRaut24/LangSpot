import "./Loader.css";

function Loader({ message = "Reading your text..." }) {
  return (
    <div className="loader-card">
      <div className="ink-dots" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className="loader-text">{message}</p>
    </div>
  );
}

export default Loader;
