import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FaGithub, FaExternalLinkAlt, FaLock, FaTrophy, FaTimes, FaChevronLeft, FaChevronRight, FaExpand } from "react-icons/fa";
import { SectionHeader, Badge } from "./Shared";
import { proyectosWeb, proyectosMovil } from "../data/content";

const withProtocol = (url) => (url.startsWith("http") ? url : `https://${url}`);
const VISIBLE_TAGS = 3;

// Las dos listas tienen campos con nombres distintos; el resto del componente usa uno solo.
const fromMobile = (p) => ({
  id: p.id,
  title: p.nombre,
  kind: p.type,
  image: p.image,
  gallery: p.galeria,
  summary: p.resumen,
  detail: p.detalle,
  tecnology: p.tecnology,
  git: p.git,
  nota: p.nota,
  premio: p.premio,
});
const fromWeb = (p) => ({
  id: p.id,
  title: p.name,
  image: p.image,
  gallery: p.image ? [p.image] : [],
  landscape: true,
  summary: p.description,
  detail: [p.description],
  tecnology: p.tecnology,
  url: p.url,
  git: p.git,
});

function CardMedia({ project, onOpen }) {
  const initials = project.title
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Ver el detalle de ${project.title}`}
      className="card-media relative block w-full h-44 overflow-hidden text-left"
    >
      {project.image ? (
        <>
          <img
            src={project.image}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover object-top group-hover:scale-105 transition duration-500"
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#150a2e] to-transparent" />
        </>
      ) : (
        <div className="w-full h-full grid place-items-center bg-gradient-to-br from-panel to-deep">
          <span className="w-20 h-32 rounded-2xl border-2 border-neoncyan/60 grid place-items-center font-display font-black text-2xl text-white">
            {initials}
          </span>
        </div>
      )}
      <span className="absolute top-3 right-3 flex items-center gap-1.5 bg-void/80 px-2 py-1 font-mono text-[10px] text-neoncyan opacity-0 group-hover:opacity-100 transition">
        <FaExpand size={9} /> VER MÁS
      </span>
    </button>
  );
}

function CardLink({ href, icon, label, tone }) {
  const tones = { cyan: "btn-secondary", pink: "btn-primary" };
  return (
    <a href={withProtocol(href)} target="_blank" rel="noreferrer" className={`btn btn-sm ${tones[tone]}`}>
      {icon} {label}
    </a>
  );
}

function ProjectLinks({ project }) {
  return (
    <>
      {project.url && <CardLink href={project.url} icon={<FaExternalLinkAlt size={10} />} label="DEMO" tone="cyan" />}
      {project.git && <CardLink href={project.git} icon={<FaGithub size={12} />} label="CÓDIGO" tone="pink" />}
      {!project.url && !project.git && (
        <span className="flex items-center gap-2 font-mono text-xs text-white/40">
          <FaLock size={10} /> {project.nota ?? "Proyecto de cursada · sin repo público"}
        </span>
      )}
    </>
  );
}

function Premio({ text }) {
  return (
    <p className="flex items-start gap-2 font-mono text-[11px] uppercase tracking-wider text-neonyellow">
      <FaTrophy size={12} className="shrink-0 mt-0.5" /> {text}
    </p>
  );
}

function ProjectCard({ project, onOpen }) {
  const hidden = project.tecnology.length - VISIBLE_TAGS;
  return (
    <article className="neon-card hud-corners rounded-xl overflow-hidden group flex flex-col">
      <CardMedia project={project} onOpen={onOpen} />
      <div className="p-5 -mt-2 relative flex flex-col flex-1">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h4 className="font-display text-lg text-white group-hover:text-neoncyan transition">{project.title}</h4>
          {project.kind && (
            <span className="shrink-0 mt-1 font-mono text-[10px] text-neonpink/80 uppercase">{project.kind}</span>
          )}
        </div>
        {project.premio && (
          <div className="mb-2">
            <Premio text={project.premio} />
          </div>
        )}
        <p className="text-white/60 text-sm leading-relaxed mb-4 line-clamp-2">{project.summary}</p>
        <div className="flex flex-wrap gap-2 mb-5">
          {project.tecnology.slice(0, VISIBLE_TAGS).map((t) => (
            <Badge key={t}>{t}</Badge>
          ))}
          {hidden > 0 && <Badge>+{hidden}</Badge>}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-3">
          <button type="button" onClick={onOpen} className="btn btn-sm btn-secondary">
            <FaExpand size={10} /> VER MÁS
          </button>
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}

/** Tira de capturas que se desliza con el dedo o con las flechas. */
function Gallery({ project }) {
  const strip = useRef(null);
  const scrollBy = (direction) => {
    const el = strip.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  if (project.gallery.length === 0) return null;

  if (project.landscape) {
    return (
      <img
        src={project.gallery[0]}
        alt={`Captura de ${project.title}`}
        className="w-full max-h-[60vh] object-contain bg-void/60"
      />
    );
  }

  return (
    <div className="relative">
      <div
        ref={strip}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory px-5 sm:px-16 py-2 pb-3 [scrollbar-width:thin] [scrollbar-color:#ff2bd6_transparent]"
      >
        {project.gallery.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={`Captura ${i + 1} de ${project.title}`}
            className="snap-center shrink-0 h-[52vh] max-h-[560px] min-h-[320px] aspect-[6/13] object-cover object-top rounded-2xl border-4 border-[#2a2d3a] bg-void"
          />
        ))}
      </div>
      {project.gallery.length > 2 && (
        <>
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Capturas anteriores"
            className="btn btn-icon absolute left-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex"
          >
            <FaChevronLeft />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Capturas siguientes"
            className="btn btn-icon absolute right-3 top-1/2 -translate-y-1/2 hidden sm:inline-flex"
          >
            <FaChevronRight />
          </button>
        </>
      )}
    </div>
  );
}

function ProjectModal({ project, onClose }) {
  const closeButton = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[85] bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="neon-card modal-panel w-full sm:max-w-5xl max-h-[92vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 p-5 sm:p-8 pb-4 sm:pb-5">
          <div>
            {project.kind && (
              <p className="font-mono text-[11px] text-neonpink/80 uppercase tracking-widest mb-1">{project.kind}</p>
            )}
            <h3 id="project-modal-title" className="font-display text-2xl sm:text-4xl font-bold text-white">
              {project.title}
            </h3>
            {project.premio && (
              <div className="mt-3">
                <Premio text={project.premio} />
              </div>
            )}
          </div>
          <button ref={closeButton} type="button" onClick={onClose} aria-label="Cerrar" className="btn btn-icon shrink-0">
            <FaTimes />
          </button>
        </div>

        <Gallery project={project} />

        <div className="grid gap-8 md:grid-cols-[1fr_240px] p-5 sm:p-8">
          <div className="space-y-4 text-white/75 leading-relaxed">
            {project.detail.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="space-y-5">
            <div>
              <p className="tag-label text-xs mb-3">// STACK</p>
              <div className="flex flex-wrap gap-2">
                {project.tecnology.map((t) => (
                  <Badge key={t}>{t}</Badge>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <ProjectLinks project={project} />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

const TABS = [
  { key: "mobile", label: "ANDROID" },
  { key: "web", label: "WEB" },
];

export default function Projects() {
  const [tab, setTab] = useState("mobile");
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const projects = tab === "web" ? proyectosWeb.map(fromWeb) : proyectosMovil.map(fromMobile);

  return (
    <section id="proyectos" className="relative max-w-6xl mx-auto px-5 py-20 sm:py-28">
      <SectionHeader index={3} subtitle="PROYECTOS" title="COSAS QUE CONSTRUÍ" />

      <div role="tablist" className="segmented mb-10">
        {TABS.map((t) => (
          <button key={t.key} role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
        {projects.map((p) => (
          <ProjectCard key={p.id} project={p} onOpen={() => setOpen(p)} />
        ))}
      </div>

      {open && <ProjectModal project={open} onClose={close} />}
    </section>
  );
}
