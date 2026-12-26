import "./Loader.css";

function Loader({ message = "Detecting language..." }) {
  return (
    <div className="loader">
      <span className="loader-spinner" />
      <span>{message}</span>
    </div>
  );
}

export default Loader;
