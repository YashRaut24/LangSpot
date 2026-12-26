import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Footer from "./components/Footer/Footer";
import HomePage from "./pages/HomePage/HomePage";
import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/history"
              element={<div className="placeholder-page">Your saved checks will appear here soon.</div>}
            />
            <Route
              path="/stats"
              element={<div className="placeholder-page">Your language insights will appear here soon.</div>}
            />
            <Route
              path="/about"
              element={<div className="placeholder-page">More details about LangSpot are coming soon.</div>}
            />
            <Route
              path="*"
              element={<div className="placeholder-page">Page not found</div>}
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
