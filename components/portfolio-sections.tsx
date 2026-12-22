import { ArrowUp } from "lucide-react";
import { education, experience, profile, skillGroups } from "@/lib/content";
import { Wordmark } from "./wordmark";
import { ProjectGallery } from "./project-motion";

export function PortfolioSections() {
  return <>
    <section id="experience" className="portfolio-section">
      <h2>Experience</h2>
      {experience.map(item => (
        <article className="experience-row" key={item.company}>
          <h3>{item.company}</h3>
          <div className="experience-detail">
            <h4>{item.role}</h4>
            {item.bullets.map(bullet => <p key={bullet}>{bullet}</p>)}
          </div>
          <span className="muted">{item.date}</span>
        </article>
      ))}
    </section>

    <section id="projects" className="portfolio-section">
      <ProjectGallery />
    </section>

    <section id="skills" className="portfolio-section">
      <h2>Skills</h2>
      <div className="skills-list">
        {skillGroups.map(group => (
          <div key={group.label}>
            <h3>{group.label}</h3>
            <p>{group.items.join(", ")}</p>
          </div>
        ))}
      </div>
      <div className="education-row">
        <h3>{education.school}</h3>
        <p>{education.degree}</p>
        <span className="muted">{education.date}</span>
      </div>
    </section>

    <section id="contact" className="portfolio-section">
      <h2>Contact</h2>
      <div className="contact-bottom">
        <a className="email-address" href={`mailto:${profile.email}`}>{profile.email}</a>
        <div className="social-links">
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        </div>
      </div>
    </section>
    <footer className="site-footer">
      <Wordmark />
      <a href="#hero">Back to top <ArrowUp size={15} /></a>
    </footer>
  </>;
}
