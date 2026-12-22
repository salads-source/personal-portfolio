"use client";

import { useEffect, useRef, useState } from "react";
import { projects } from "@/lib/content";
import { ProjectDiagram } from "./project-diagram";

type Project = (typeof projects)[number];

function Playback({ paused, toggle }: { paused: boolean; toggle: () => void }) {
  return (
    <button type="button" className="project-playback" onClick={toggle}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
        <path d={paused ? "M3 1 13 7 3 13Z" : "M2 1h3v12H2zm7 0h3v12H9z"} />
      </svg>
      {paused ? "Play" : "Pause"}<span className="sr-only"> project animations</span>
    </button>
  );
}

function ProjectTile({ project, running, open }: {
  project: Project;
  running: boolean;
  open: () => void;
}) {
  const [preview, setPreview] = useState<number | null>(null);
  return (
    <h3>
      <button
        type="button"
        className="project-tile"
        aria-haspopup="dialog"
        onClick={event => {
          event.currentTarget.focus({ preventScroll: true });
          open();
        }}
        onPointerMove={event => {
          if (!running || event.pointerType === "touch") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          setPreview((event.clientX - bounds.left) / bounds.width);
        }}
        onPointerLeave={() => setPreview(null)}
      >
        <span className="project-company">{project.context}</span>
        <ProjectDiagram type={project.visual} running={running} position={preview ?? project.control.start} />
        <span className="project-title">{project.title}</span>
      </button>
    </h3>
  );
}

export function ProjectGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const [positions, setPositions] = useState<Partial<Record<Project["visual"], number>>>({});
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPreference = () => setReduced(media.matches);
    const onVisibility = () => setVisible(!document.hidden);
    onPreference();
    onVisibility();
    media.addEventListener("change", onPreference);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      media.removeEventListener("change", onPreference);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (selected) dialog.current?.showModal();
  }, [selected]);

  function closeProject() {
    dialog.current?.close();
    setSelected(null);
  }

  const running = visible && !paused && !reduced;
  const playback = !reduced && <Playback paused={paused} toggle={() => setPaused(value => !value)} />;
  const position = selected ? positions[selected.visual] ?? selected.control.start : 0;
  const step = selected ? Math.round(position * selected.control.steps) : 0;
  const update = (value: number) => {
    if (!selected) return;
    const steps = selected.control.steps;
    setPositions(previous => ({ ...previous, [selected.visual]: Math.round(value * steps) / steps }));
  };

  return (
    <>
      <div className="project-toolbar">
        <h2>Projects</h2>
        {playback}
      </div>
      <div className="projects-grid">
        {projects.map(project => (
          <ProjectTile key={project.visual} project={project} running={running && !selected} open={() => setSelected(project)} />
        ))}
      </div>
      <dialog
        className="project-dialog"
        ref={dialog}
        aria-labelledby="project-heading"
        onCancel={event => {
          event.preventDefault();
          closeProject();
        }}
        onClick={event => {
          if (event.target === event.currentTarget) closeProject();
        }}
      >
        {selected && (
          <>
            <button type="button" className="project-close" aria-label="Close project" onClick={closeProject} />
            <div className="project-detail">
              <div className="project-demo">
                <ProjectDiagram type={selected.visual} running={running} position={position} onPosition={update} />
                <div className="project-controls">
                  <label>
                    {selected.control.label}
                    <input
                      type="range"
                      min="0"
                      max={selected.control.steps}
                      value={step}
                      aria-valuetext={
                        selected.visual === "kyc-pipeline" ? "RON"[step] :
                        selected.visual === "agent-orchestration" ? `Route ${step + 1} of 5` :
                        `${step}%`
                      }
                      onChange={event => update(event.target.valueAsNumber / selected.control.steps)}
                    />
                  </label>
                  {playback}
                </div>
              </div>
              <div className="project-notes">
                <p>{selected.context}</p>
                <h2 id="project-heading">{selected.title}</h2>
                <p>{selected.description}</p>
                <p>{selected.impact}</p>
              </div>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
