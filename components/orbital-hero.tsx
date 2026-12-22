"use client";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowDown, ArrowUpRight, Pause, Play } from "lucide-react";
import { profile } from "@/lib/content";
const EffectScene = dynamic(() => import("./effect-scene").then(m => m.EffectScene), { ssr: false });
export function OrbitalHero() {
  const [paused, setPaused] = useState(false);
  return <section id="hero" className="orbital-hero">
    <div className="hero-art">
      <EffectScene paused={paused} />
      <button className="motion-control micro" onClick={() => setPaused(!paused)} aria-label={paused ? "Play black hole animation" : "Pause black hole animation"} aria-pressed={paused}>{paused ? <Play size={12} /> : <Pause size={12} />} {paused ? "PLAY" : "PAUSE"}</button>
    </div>
    <div className="hero-copy" id="about">
      <h1>{profile.name}<span className="accent">.</span></h1>
      <p className="hero-role">{profile.role} in {profile.location}</p>
      <p className="hero-description">{profile.headline}</p>
      <div className="hero-actions">
        <a className="primary-link" href="#projects">View projects <ArrowDown size={16} /></a>
        <a className="text-link" href={`mailto:${profile.email}`}>Email me <ArrowUpRight size={16} /></a>
      </div>
    </div>
  </section>;
}
