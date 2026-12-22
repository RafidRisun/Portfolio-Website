import { skillGroups } from "../data";
import { awards, community, education, location, thesis } from "../profile";

export const aboutSections = ["Bio", "Skills", "Education", "Community"];

export function Bio() {
  return (
    <section>
      <p>I’m <strong>Rafid Hassan Risun</strong>, a software developer and illustrator based in {location}. I build mobile apps, web platforms and tools for animation teams.</p>
      <p>I studied computer science and now combine field research, visual storytelling and technology to make public information easier to understand and use.</p>
      <h3>Languages</h3>
      <p>Bangla (native) · English (IELTS Academic 7.5)</p>
    </section>
  );
}

export function Education() {
  return (
    <section>
      <h3>Education</h3>
      {education.map(item => (
        <article key={item.qualification}>
          <h4>{item.qualification}</h4>
          <p>{item.school}</p>
          <small>{item.year} · {item.result}</small>
        </article>
      ))}
      <h3>Thesis</h3>
      <p><em>{thesis}</em></p>
      <p>My team observed people using television remotes and collected questionnaire responses to improve the volume and power controls.</p>
      <h3>Certificates &amp; awards</h3>
      {awards.map(award => <p key={award}>{award}</p>)}
    </section>
  );
}

export function Community() {
  return (
    <section>
      <h3>Community</h3>
      {community.map(club => (
        <article key={club.name}>
          <h4>{club.name}</h4>
          <small>{club.role}</small>
          <p>{club.summary}</p>
        </article>
      ))}
    </section>
  );
}

export function AboutContent() {
  return (
    <>
      <Bio />
      <section>
        <h3>Skills</h3>
        {skillGroups.map(group => (
          <article key={group.name}>
            <h4>{group.name}</h4>
            <ul>
              {group.items.map(skill => <li key={skill.id}>{skill.icon} {skill.label}</li>)}
            </ul>
          </article>
        ))}
      </section>
      <Education />
      <Community />
    </>
  );
}
