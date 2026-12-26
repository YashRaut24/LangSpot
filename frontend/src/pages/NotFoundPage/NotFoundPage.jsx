import { Link } from "react-router-dom";
import "./NotFoundPage.css";

function NotFoundPage() {
  return (
    <div className="not-found">
      <div className="not-found-stamp">?</div>
      <h1 className="not-found-title">We couldn&apos;t find that page</h1>
      <p className="not-found-desc">
        It looks like this link wandered off. Let&apos;s head back to the detector.
      </p>
      <Link to="/" className="not-found-btn">
        Back to LangSpot →
      </Link>
    </div>
  );
}

export default NotFoundPage;
