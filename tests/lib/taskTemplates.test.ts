import { describe, expect, it } from "vitest";
import { getTemplateByCategory, getTemplateById, TASK_TEMPLATES } from "@/lib/taskTemplates";

describe("task template helpers", () => {
  it("returns only templates in the requested category", () => {
    const exerciseTemplates = getTemplateByCategory("exercise");

    expect(exerciseTemplates.length).toBeGreaterThan(0);
    expect(exerciseTemplates.every((template) => template.category === "exercise")).toBe(true);
    expect(getTemplateByCategory("unknown")).toEqual([]);
  });

  it("looks up an existing task by title and returns undefined for unknown titles", () => {
    expect(getTemplateById(TASK_TEMPLATES[0].title)).toEqual(TASK_TEMPLATES[0]);
    expect(getTemplateById("Not a task")).toBeUndefined();
  });
});
