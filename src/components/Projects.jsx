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

/** Carrusel de capturas: una por vez, se desliza con el dedo o con las flechas. */
function Carousel({ project }) {
  const strip = useRef(null);
  const [index, setIndex] = useState(0);
  const count = project.gallery.length;

  const goTo = (i) => {
    const el = strip.current;
    if (el) el.scrollTo({ left: Math.max(0, Math.min(count - 1, i)) * el.clientWidth, behavior: "smooth" });
  };
  const syncIndex = () => {
    const el = strip.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  if (count === 0) return null;

  return (
    <div className="flex h-full flex-col">
      <div
        ref={strip}
        onScroll={syncIndex}
        className="no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto"
      >
        {project.gallery.map((src, i) => (
          <div key={src} className="flex h-full w-full shrink-0 snap-center items-center justify-center px-4 py-3">
            <img
              src={src}
              alt={`Captura ${i + 1} de ${project.title}`}
              draggable={false}
              className={`max-h-full max-w-full object-contain ${
                project.landscape ? "rounded-md" : "rounded-2xl border-4 border-[#2a2d3a]"
              }`}
            />
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="flex shrink-0 items-center justify-center gap-3 pb-3">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Captura anterior"
            className="btn btn-icon btn-sm !h-8 !w-8 disabled:opacity-30"
          >
            <FaChevronLeft size={12} />
          </button>
          <div className="flex items-center gap-1.5">
            {project.gallery.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ver la captura ${i + 1}`}
                className={`h-1.5 transition-all ${i === index ? "w-5 bg-neonpink" : "w-1.5 bg-white/30 hover:bg-white/60"}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index === count - 1}
            aria-label="Captura siguiente"
            className="btn btn-icon btn-sm !h-8 !w-8 disabled:opacity-30"
          >
            <FaChevronRight size={12} />
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Detalle de un proyecto. En escritorio entra en la pantalla sin scroll: el carrusel a la izquierda
 * y el texto a la derecha. En celular ocupa toda la pantalla con la cabecera fija arriba.
 */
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

  const columns = project.landscape ? "minmax(0, 1.4fr) minmax(0, 1fr)" : "380px minmax(0, 1fr)";

  return createPortal(
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/80 backdrop-blur-sm md:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`neon-card modal-panel w-full overflow-hidden md:w-[min(1120px,94vw)] ${
          project.landscape ? "max-h-[100dvh] md:max-h-[88vh]" : "h-[100dvh] md:h-[min(720px,88vh)]"
        }`}
      >
        <div
          style={{ gridTemplateColumns: columns }}
          className="modal-scroll flex h-full flex-col overflow-y-auto md:grid md:grid-rows-[auto_minmax(0,1fr)] md:overflow-hidden"
        >
          <header className="modal-header sticky top-0 z-10 flex shrink-0 items-start justify-between gap-4 px-5 py-4 md:static md:col-start-2 md:row-start-1 md:px-8 md:pb-4 md:pt-8">
            <div className="min-w-0">
              {project.kind && (
                <p className="mb-1 font-mono text-[11px] uppercase tracking-widest text-neonpink/80">{project.kind}</p>
              )}
              <h3 id="project-modal-title" className="font-display text-2xl font-bold text-white md:text-4xl">
                {project.title}
              </h3>
              {project.premio && (
                <div className="mt-2">
                  <Premio text={project.premio} />
                </div>
              )}
            </div>
            <button ref={closeButton} type="button" onClick={onClose} aria-label="Cerrar" className="btn btn-icon shrink-0">
              <FaTimes />
            </button>
          </header>

          <div
            className={`shrink-0 bg-void/50 md:col-start-1 md:row-span-2 md:row-start-1 md:border-r md:border-neoncyan/15 ${
              project.landscape ? "aspect-[16/10]" : "h-[62vh] md:h-full"
            }`}
          >
            <Carousel project={project} />
          </div>

          <div className="modal-scroll px-5 pb-10 pt-5 md:col-start-2 md:row-start-2 md:overflow-y-auto md:px-8 md:pb-8 md:pt-0">
            <div className="space-y-3 leading-relaxed text-white/75 md:text-[15px]">
              {project.detail.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <p className="tag-label mb-3 mt-6 text-xs">// STACK</p>
            <div className="flex flex-wrap gap-2">
              {project.tecnology.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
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
