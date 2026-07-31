"use client";

import { useState } from "react";
import ProjectCard from "@/components/notes/ProjectCard";
import NewProjectForm from "@/components/notes/NewProjectForm";
import DeadlineCalendar from "@/components/notes/DeadlineCalendar";
import DailyNotesCalendar from "@/components/notes/DailyNotesCalendar";
import StatsChart from "@/components/notes/StatsChart";
import type { Project, Subtask, DailyNote } from "@/lib/types";

export default function NotesApp({
  initialProjects,
  initialSubtasksByProject,
  initialDailyNotes,
}: {
  initialProjects: Project[];
  initialSubtasksByProject: Record<string, Subtask[]>;
  initialDailyNotes: DailyNote[];
}) {
  const [projects, setProjects] = useState(initialProjects);
  const [subtasksByProject, setSubtasksByProject] = useState(
    initialSubtasksByProject
  );

  function handleProjectCreated(project: Project) {
    setProjects((prev) => [...prev, project]);
    setSubtasksByProject((prev) => ({ ...prev, [project.id]: [] }));
  }

  function handleSubtasksChange(projectId: string, subtasks: Subtask[]) {
    setSubtasksByProject((prev) => ({ ...prev, [projectId]: subtasks }));
  }

  function handleProjectDeleted(projectId: string) {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    setSubtasksByProject((prev) => {
      const next = { ...prev };
      delete next[projectId];
      return next;
    });
  }

  return (
    <div className="space-y-16">
      <div>
        <div className="grid sm:grid-cols-2 gap-6 mb-6">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              subtasks={subtasksByProject[project.id] ?? []}
              onSubtasksChange={handleSubtasksChange}
              onProjectDeleted={handleProjectDeleted}
            />
          ))}
        </div>
        <NewProjectForm onCreated={handleProjectCreated} />
      </div>

      <div>
        <h2 className="font-display text-2xl italic mb-6">
          ปฏิทินกำหนดส่งงาน
        </h2>
        <DeadlineCalendar projects={projects} />
      </div>

      <div>
        <h2 className="font-display text-2xl italic mb-6">สถิติภาพรวม</h2>
        <StatsChart projects={projects} subtasksByProject={subtasksByProject} />
      </div>

      <div>
        <h2 className="font-display text-2xl italic mb-6">บันทึกรายวัน</h2>
        <DailyNotesCalendar initialNotes={initialDailyNotes} />
      </div>
    </div>
  );
}
