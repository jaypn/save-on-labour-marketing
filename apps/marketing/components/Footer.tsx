export default function Footer() {
  const logoSrc = "/logo.png?v=20260415-3";

  return (
    <footer className="footer footer-compact">
      <div className="footer-compact-line">
        <img src={logoSrc} alt="Save On Labour Concrete" className="footer-compact-logo" />
        <span className="footer-tagline">Quality concrete work that saves you money.</span>
        <span className="footer-dot" aria-hidden="true">•</span>
        <span>&copy; 2026 Save On Labour Concrete Ltd.</span>
        <span className="footer-dot" aria-hidden="true">•</span>
        <a href="tel:+17808075554">780-807-5554</a>
        <span className="footer-dot" aria-hidden="true">•</span>
        <a href="mailto:info@saveonlabourconcrete.com">info@saveonlabourconcrete.com</a>
      </div>
    </footer>
  );
}
