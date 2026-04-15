import ContactForm from "../components/ContactForm";
import Header from "../components/Header";
import Footer from "../components/Footer";
import WorkforceAppButton from "../components/WorkforceAppButton";
import ProjectGrid from "../components/ProjectGrid";
import { getBeforeAfterItems, getSanityImageUrl, hasSanityConfig } from "../lib/sanity";
import type { BeforeAfterItem } from "../lib/sanity";

const dashboardUrl = process.env.NEXT_PUBLIC_DASHBOARD_URL || 'http://localhost:3000/login';

const services = [
  'Driveways',
  'Garage Floors',
  'Detached Garage Pads',
  'Basement Floors',
  'Patios',
  'Sidewalks',
  'Concrete Removal & Replacement',
  'Broom Finish',
  'Exposed Concrete',
  'Stamped Concrete',
];

export default async function HomePage() {
  let projects: BeforeAfterItem[] = [];
  let sanityFetchFailed = false;

  if (hasSanityConfig) {
    try {
      projects = (await getBeforeAfterItems()).slice(0, 4);
    } catch (error) {
      sanityFetchFailed = true;
      console.error("Failed to load Sanity projects:", error);
    }
  }

  const projectsWithImages = projects
    .map((project) => ({
      ...project,
      beforeImageUrl: getSanityImageUrl(project.beforeImage, 1200),
      afterImageUrl: getSanityImageUrl(project.afterImage, 1200),
    }))
    .filter((project) => project.beforeImageUrl || project.afterImageUrl);

  return (
    <main>
      <section className="hero">
        <Header dashboardUrl={dashboardUrl} />

        <div className="hero-grid">
          <div>
            <p className="eyebrow">Save On Labour Concrete Ltd.</p>
            <h1>Quality concrete work that saves you money.</h1>
            <p className="hero-copy">
              We prepare, remove, replace, place, and finish concrete for driveways, detached garage pads, garage floors, patios, basements, and sidewalks across Edmonton and surrounding areas. Working with new home builders, private homeowners, and contractors, we deliver custom solutions tailored to your needs.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#quote">Request a Quote</a>
              {/* <a className="btn btn-secondary" href="/before-after">Before & After Gallery</a> */}
              <WorkforceAppButton />
            </div>
            <div className="hero-badges">
              <span>Edmonton & area</span>
              <span>Concrete flatwork</span>
              <span>Jobsite-ready crews</span>
              <span>Quote & schedule fast</span>
            </div>
          </div>

          <div className="showcase-card">
            <div className="hero-photo">
              <img src="/hero-bg.jpg" alt="Concrete work project by Save On Labour" />
            </div>
            <div className="showcase-top">
              <div>
                <p className="muted">Service area</p>
                <h3>Edmonton, St. Albert, Sherwood Park, Leduc, Beaumont, Spruce Grove, Stony Plain, Fort Saskatchewan, Devon, Morinville, Nisku, Calmar, Millet, Bon Accord, Gibbons, Legal, and nearby communities</h3>
              </div>
            </div>
          </div>
        </div>

        <div className="hero-services-row" aria-label="Hero services">
          {services.map((service) => (
            <div key={service} className="service-card hero-service-item">
              <div className="feature-icon">✓</div>
              <p>{service}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="section">
        <div className="section-head">
          <p className="eyebrow">About us</p>
          <h2>Expert concrete finishing and budget-friendly solutions.</h2>
        </div>
        <div className="about-grid">
          <div className="panel about-text-panel">
            <p>
              Every job is unique. Our trained finishers apply their skills to your project as if it were their own, using specific finishing techniques to get the best possible finish.
            </p>
            <p>
              We work within your budget and deliver the concrete solutions you need—whether you're a new home builder, private homeowner, or contractor.
            </p>
            <p>
              From site prep to final finishing, our crew plans each phase carefully so your project stays organized, on schedule, and ready for long-term performance in Alberta weather.
            </p>
            <p>
              We focus on clear communication, clean job sites, and consistent quality control so you always know what to expect from start to finish.
            </p>
            <p>
              Our goal is simple: deliver strong, clean, and reliable concrete work that looks professional on day one and stays durable for years.
            </p>
            <ul className="about-bullets">
              <li>Free estimates and detailed quotes</li>
              <li>Custom design ideas tailored to your needs</li>
              <li>Budget-friendly concrete finishing</li>
              <li>Professional finishers with years of experience</li>
            </ul>
          </div>
          <div className="panel highlight">
            <div className="about-photo">
              <img src="/work-1.jpg" alt="Concrete crew finishing a slab" />
              <div className="about-photo-overlay">Built for durability. Finished with care.</div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="section alt">
        <div className="section-head">
          <p className="eyebrow">Our concrete services</p>
          <h2>Everything you need for a complete concrete workflow.</h2>
        </div>
        <div className="service-list">
          <div className="service-card-panel">
            <h3>Flatwork</h3>
            <p>Driveways, sidewalks, patios, garage floors, basement slabs, and detached garage pads finished with broom, salt, exposed aggregate, or stamped textures.</p>
          </div>
          <div className="service-card-panel">
            <h3>Removal & replacement</h3>
            <p>Concrete removal and replacement for worn, cracked, or uneven surfaces, with clean tear-out, prep, and repour planning.</p>
          </div>
          <div className="service-card-panel">
            <h3>Site prep</h3>
            <p>Forming, excavation support, subgrade preparation, and placement planning to keep pours on time and ready for Alberta conditions.</p>
          </div>
          <div className="service-card-panel">
            <h3>Detached garages</h3>
            <p>Detached garage pads and floors built for proper layout, drainage, and durable long-term use.</p>
          </div>
          <div className="service-card-panel">
            <h3>Repairs & restoration</h3>
            <p>Concrete patching, joint sealing, surface repair, and resurfacing for existing surfaces that need a clean refresh.</p>
          </div>
        </div>
      </section>

      <section id="projects" className="section">
        <div className="section-head">
          <p className="eyebrow">Recent projects</p>
          <h2>Real before and after concrete work from Edmonton and surrounding areas.</h2>
        </div>

        {projectsWithImages.length === 0 ? (
          <article className="before-after-card">
            <div className="before-after-head">
              <h3>Testing mode: no projects found yet</h3>
              <p>
                {sanityFetchFailed
                  ? "Sanity fetch failed. Check your project ID, dataset, and API/CORS settings in Sanity Manage."
                  : hasSanityConfig
                  ? "Sanity is connected. Add and publish a Recent Project (beforeAfter/recentProject) document in Sanity Studio to see it here."
                  : "Sanity is not configured. Add NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET in apps/marketing/.env.local."}
              </p>
            </div>
            <p className="before-after-description">
              Required fields: title, area, description, beforeImage, afterImage.
            </p>
          </article>
        ) : (
          <ProjectGrid projects={projectsWithImages} />
        )}
      </section>
      

      {/*
      <section className="section">
        <div className="section-head">
          <p className="eyebrow">Recent projects</p>
          <h2>Real jobsite photos from our latest concrete work.</h2>
        </div>
        <div className="gallery-grid">
          <article className="preview-thumb preview-featured">
            <img src="/work-1.jpg" alt="Completed concrete project" />
            <p className="preview-caption">Finished concrete surface with clean detailing and long-term performance.</p>
          </article>
          <article className="preview-thumb">
            <img src="/work-2.jpg" alt="Concrete slab and finishing work" />
            <p className="preview-caption">On-site slab placement and finishing process.</p>
          </article>
          <article className="preview-thumb">
            <img src="/work-3.jpg" alt="Concrete work in progress" />
            <p className="preview-caption">Work in progress with form setup, grading, and edge work.</p>
          </article>
        </div>
      </section>
      */}

      <section id="quote" className="section">
        <div className="section-head">
          <p className="eyebrow">Request a quote</p>
          <h2>Send project details and we’ll respond with pricing and availability.</h2>
        </div>
        <div className="quote-grid">
          <div className="panel quote-image-panel">
            <div className="quote-photo">
              <img src="/work-3.jpg" alt="Concrete project preview near request form" />
            </div>
          </div>
          <div className="panel quote-form-panel">
            <h3>Ready to talk concrete?</h3>
            <p>Describe your job, location, target dates, and the type of service you need. Our local Edmonton team serves Edmonton, St. Albert, Sherwood Park, Leduc, Beaumont, Spruce Grove, Stony Plain, Fort Saskatchewan, Devon, Morinville, Nisku, Calmar, Millet, Bon Accord, Gibbons, Legal, and surrounding areas.</p>
            <p>Use the form to request a quote or ask for a call back from our crew scheduler.</p>
            <ContactForm />
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
