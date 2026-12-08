import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "@/components/ui/EmptyState";

describe("EmptyState", () => {
  it("announces its content and invokes an optional call to action", () => {
    const onCtaClick = vi.fn();
    render(
      <EmptyState
        title="No saved tasks"
        description="Save a task to find it here."
        ctaLabel="Browse tasks"
        onCtaClick={onCtaClick}
      />,
    );

    expect(screen.getByRole("region", { name: "No saved tasks" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Browse tasks" }));
    expect(onCtaClick).toHaveBeenCalledOnce();
  });
});
