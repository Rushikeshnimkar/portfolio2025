"use client";
/* eslint-disable @next/next/no-img-element -- Anime.js clones this image into the original project dialog; retain the existing media layout. */
import { FiGithub, FiExternalLink } from "react-icons/fi";
import { useEffect, useRef, useCallback } from "react";

const SEO = {
  title: "Rushikesh Nimkar | Projects Portfolio",
  description:
    "Explore my portfolio of web development and software engineering projects. Featuring Next.js, React, TypeScript, and blockchain applications.",
  keywords:
    "portfolio, portfolio-template, web developer portfolio, software engineer, React projects, Next.js portfolio, TypeScript, blockchain projects, GitHub contributions, developer showcase, open source, frontend developer, full stack developer, responsive design, UI/UX, modern portfolio",
};

import { projects, extractYouTubeId } from "@/data/portfolio/projects";

export default function Projects() {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const layoutRef = useRef<any>(null);
  const layoutReady = useRef<Promise<void> | null>(null);

  const ensureLayout = useCallback(async () => {
    if (layoutRef.current) return;
    if (!layoutReady.current) {
      layoutReady.current = (async () => {
        const { createLayout } = await import("animejs/layout");
        if (!dialogRef.current) return;
        layoutRef.current = createLayout(dialogRef.current, {
          children: [".item", "h2", ".item-tags", ".item-media"],
          properties: ["--overlay-alpha"],
        });
      })();
    }
    await layoutReady.current;
  }, []);

  useEffect(() => {
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      name: SEO.title,
      description: SEO.description,
      mainEntity: {
        "@type": "Person",
        name: "Rushikesh Nimkar",
        url: "https://github.com/Rushikeshnimkar",
      },
    };
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.text = JSON.stringify(structuredData);
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
      if (layoutRef.current?.revert) layoutRef.current.revert();
    };
  }, []);

  const closeModal = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const openItem = document.querySelector(
      "#projects-grid .item.is-open"
    ) as HTMLElement | null;

    if (layoutRef.current) {
      layoutRef.current.update(() => {
        dialog.close();
        if (openItem) {
          openItem.classList.remove("is-open");
          openItem.focus();
        }
      });
    } else {
      dialog.close();
      if (openItem) openItem.classList.remove("is-open");
    }

    dialog.querySelectorAll("iframe").forEach(frame => frame.remove());
    document.body.style.overflow = "auto";
  }, []);

  const openModal = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      const dialog = dialogRef.current;
      if (!dialog) return;

      const target = e.target as HTMLElement;
      if (target.closest("a")) return;

      const item = (e.currentTarget as HTMLElement).closest(
        ".item"
      ) as HTMLElement;
      if (!item) return;

      const clone = item.cloneNode(true) as HTMLElement;
      dialog.innerHTML = "";
      dialog.appendChild(clone);

      const youtubeMedia = clone.querySelector(
        ".item-media[data-youtube-id]"
      ) as HTMLElement | null;
      if (youtubeMedia) {
        const ytId = youtubeMedia.getAttribute("data-youtube-id");
        if (ytId) {
          youtubeMedia.innerHTML = `
            <iframe
              src="https://www.youtube.com/embed/${ytId}?autoplay=1&mute=0&loop=1&playlist=${ytId}"
              class="item-media-iframe"
              title="YouTube video player"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            ></iframe>
          `;
        }
      }

      await ensureLayout();

      if (layoutRef.current) {
        layoutRef.current.update(
          () => {
            dialog.showModal();
            item.classList.add("is-open");
          },
          { duration: 450 }
        );
      } else {
        dialog.showModal();
        item.classList.add("is-open");
      }

      document.body.style.overflow = "hidden";
    },
    [ensureLayout]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      closeModal();
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target === dialog || target.closest(".dialog-close-btn")) {
        closeModal();
      }
    };

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("click", handleClick);

    return () => {
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("click", handleClick);
    };
  }, [closeModal]);

  return (
    <>

      <div
        id="projects-page"
        className="min-h-screen w-full text-ocean-ice mt-10 relative z-10"
      >
        <div id="projects-container" className="max-w-7xl mx-auto px-4 py-8">
          <h1
            id="projects-title"
            className="text-4xl mb-10 text-center sm:text-5xl md:text-6xl font-bold font-display text-gradient-ocean text-glow"
          >
            Projects
          </h1>

          <div
            id="projects-grid"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
          >
            {projects.map((project) => {
              const ytId =
                project.media.type === "youtube"
                  ? extractYouTubeId(project.media.src)
                  : undefined;

              return (
                <button
                  key={project.id}
                  type="button"
                  className="item"
                  data-layout-id={`project-${project.id}`}
                  onClick={openModal}
                >
                  <span className="dialog-close-btn" aria-label="Close">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </span>

                  <div
                    className="item-media"
                    data-layout-id={`media-${project.id}`}
                    {...(ytId ? { "data-youtube-id": ytId } : {})}
                  >
                    <img
                      src={
                        project.media.type === "youtube"
                          ? project.media.thumbnail
                          : project.media.src
                      }
                      alt={project.title}
                      className="item-media-img"
                      width={640}
                      height={360}
                      loading="lazy"
                      decoding="async"
                    />
                    {project.media.type === "youtube" && (
                      <div className="item-play-overlay">
                        <svg
                          width="48"
                          height="48"
                          viewBox="0 0 64 64"
                          fill="none"
                        >
                          <circle
                            cx="32"
                            cy="32"
                            r="32"
                            fill="rgba(0,0,0,0.5)"
                          />
                          <polygon points="26,20 48,32 26,44" fill="#fff" />
                        </svg>
                      </div>
                    )}
                  </div>

                  <div className="item-content">
                    <h2 data-layout-id={`title-${project.id}`}>
                      {project.title}
                    </h2>

                    <div
                      className="item-tags"
                      data-layout-id={`tags-${project.id}`}
                    >
                      {project.tags.map((tag) => (
                        <span key={tag} className="item-tag">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <p className="item-description">{project.description}</p>

                    <div className="item-links">
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="item-link item-link-github"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <FiGithub className="w-5 h-5" />
                        View Source
                      </a>
                      {project.link && (
                        <a
                          href={project.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="item-link item-link-live"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FiExternalLink className="w-5 h-5" />
                          Live Demo
                        </a>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <dialog ref={dialogRef} id="layout-dialog" />
    </>
  );
}
