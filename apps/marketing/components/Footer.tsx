export default function Footer() {
  const logoSrc = "/logo.png?v=20260415-3";

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <img src={logoSrc} alt="Save On Labour Concrete" className="footer-logo" />
          <p className="footer-desc">Quality concrete work that saves you money.</p>
        </div>

        <div className="footer-section">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#about">About</a></li>
            <li><a href="#projects">Projects</a></li>
            <li><a href="#services">Services</a></li>
            {/* <li><a href="/before-after">Before & After</a></li> */}
            <li><a href="#quote">Request Quote</a></li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Contact</h4>
          <p>Save On Labour Concrete Ltd.</p>
          <p><a href="tel:+17805550199">(780) 555-0199</a></p>
          <p><a href="mailto:info@saveonlabour.ca">info@saveonlabour.ca</a></p>
        </div>

        <div className="footer-section">
          <h4>Services</h4>
          <ul>
            <li>Driveways</li>
            <li>Garage Floors</li>
            <li>Detached Garage Pads</li>
            <li>Concrete Removal & Replacement</li>
            <li>Patios & Sidewalks</li>
            <li>Stamped Concrete</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; 2026 Save On Labour Concrete Ltd. All rights reserved.</p>
      </div>
    </footer>
  );
}
