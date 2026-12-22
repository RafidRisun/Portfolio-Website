import React from "react";
import { dotFont } from "../font/localFonts";
import type { Project } from "../data";

export default function ProjectCard({
  project,
  dark,
}: {
  project: Project;
  dark: boolean;
}) {
  return (
    <div
      key={project.id}
      className={`p-4 flex flex-col justify-between rounded min-h-80 ${
        dark ? "bg-gray-800" : "bg-black"
      }`}
    >
      <div className="text-white">
        <h2 className={`text-lg sm:text-2xl ${dotFont.className}`}>
          {project.title}
        </h2>
        <h2 className="text-sm sm:text-lg">{project.tech}</h2>
        <p className="mt-2 text-sm sm:text-md whitespace-pre-line">
          {project.description}
        </p>
      </div>
      <div className="mt-4 flex flex-col gap-2">
        {project.repo && (
          <a href={project.repo} className="text-sm text-white hover:underline">
            View on GitHub
          </a>
        )}
        {project.video && (
          <a
            href={project.video}
            className="text-sm text-white hover:underline"
          >
            Video Demo
          </a>
        )}
        {project.live && (
          <a href={project.live} className="text-sm text-white hover:underline">
            {project.liveLabel ?? "Live"}
          </a>
        )}
        {project.appstore && (
          <a
            href={project.appstore}
            className="text-sm text-white hover:underline"
          >
            App Store
          </a>
        )}
      </div>
    </div>
  );
}
