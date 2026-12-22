import React from "react";
import { dotFont } from "../font/localFonts";
import type { Experience } from "../experience";

export default function ExperienceCard({
  exp,
}: {
  exp: Experience;
}) {
  return (
    <div key={exp.id} className="text-white mb-4">
      <h2 className={`text-lg sm:text-2xl ${dotFont.className}`}>
        {exp.company.replace(" -- ", " — ")}
      </h2>
      <h3 className="text-sm sm:text-lg">{exp.role}</h3>
      <p className="text-sm sm:text-md">{[exp.period, exp.location].filter(Boolean).join(" · ")}</p>
      {exp.summary && <p className="mt-2">{exp.summary}</p>}
      {exp.website && <a className="underline" href={exp.website} target="_blank" rel="noopener noreferrer">Visit studio ↗</a>}
    </div>
  );
}
