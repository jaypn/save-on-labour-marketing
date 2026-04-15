"use client";

import { useState, useEffect, useCallback } from "react";
import type { BeforeAfterItem } from "../lib/sanity";

type ProjectCard = BeforeAfterItem & {
  beforeImageUrl?: string | null;
  afterImageUrl?: string | null;
};

interface Props {
  projects: ProjectCard[];
}

interface LightboxImage {
  url: string;
  alt: string;
}

export default function ProjectGrid({ projects }: Props) {
  const [lightbox, setLightbox] = useState<LightboxImage | null>(null);

  const close = useCallback(() => setLightbox(null), []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, close]);

  return (
    <>
      <div className="before-after-grid">
        {projects.map((project) => {
          const beforeImageUrl = project.beforeImageUrl || null;
          const afterImageUrl = project.afterImageUrl || null;
          const hasLongDescription = Boolean(
            project.description && project.description.length > 180
          );

          return (
            <article key={project._id} className="before-after-card">
              <div className="before-after-head">
                <h3>{project.title}</h3>
                {project.area ? <p>{project.area}</p> : null}
              </div>

              <div className="before-after-images">
                {beforeImageUrl ? (
                  <div className="before-after-image-block">
                    <span>Before</span>
                    <img
                      src={beforeImageUrl}
                      alt={`${project.title} before`}
                      className="zoomable-image"
                      onClick={() =>
                        setLightbox({ url: beforeImageUrl, alt: `${project.title} before` })
                      }
                    />
                  </div>
                ) : null}

                {afterImageUrl ? (
                  <div className="before-after-image-block">
                    <span>After</span>
                    <img
                      src={afterImageUrl}
                      alt={`${project.title} after`}
                      className="zoomable-image"
                      onClick={() =>
                        setLightbox({ url: afterImageUrl, alt: `${project.title} after` })
                      }
                    />
                  </div>
                ) : null}
              </div>

              {project.description ? (
                hasLongDescription ? (
                  <details className="project-description">
                    <summary className="project-description-toggle">
                      <span className="toggle-label-more">Read more</span>
                      <span className="toggle-label-less">Show less</span>
                    </summary>
                    <div className="project-description-body">
                      <p className="before-after-description">{project.description}</p>
                    </div>
                  </details>
                ) : (
                  <p className="before-after-description">{project.description}</p>
                )
              ) : null}
            </article>
          );
        })}
      </div>

      {lightbox && (
        <div className="lightbox-overlay" onClick={close} role="dialog" aria-modal="true" aria-label="Image viewer">
          <button className="lightbox-close" onClick={close} aria-label="Close">✕</button>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.url} alt={lightbox.alt} className="lightbox-img" />
          </div>
        </div>
      )}
    </>
  );
}
