import BeforeAfterUploader from "../../components/BeforeAfterUploader";
import Footer from "../../components/Footer";

export const metadata = {
  title: "Before & After | Save On Labour",
  description: "Upload before and after concrete project photos with descriptions for Edmonton and surrounding areas.",
};

export default function BeforeAfterPage() {
  return (
    <main>
      <section className="hero">
        <div className="hero-grid">
          <div>
            <p className="eyebrow">Before & After Gallery</p>
            <h1>Share project photos and descriptions with our concrete team.</h1>
            <p className="hero-copy">
              Use this page to collect before and after images from your concrete projects, plus the details our scheduler needs to follow up.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#upload">Upload Photos</a>
              <a className="btn btn-secondary" href="/">Back to Home</a>
            </div>
          </div>
        </div>
      </section>

      <section id="upload" className="section">
        <div className="section-head">
          <p className="eyebrow">Project upload</p>
          <h2>Upload before and after images with a short description.</h2>
        </div>
        <BeforeAfterUploader />
      </section>
      <Footer />
    </main>
  );
}
