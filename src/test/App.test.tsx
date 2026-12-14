import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "../App";

beforeEach(() => localStorage.clear());

describe("App", () => {
  it("shows the cash-flow verdict and metrics", () => {
    render(<App />);
    expect(screen.getByText("Gross rental yield")).toBeInTheDocument();
    expect(screen.getByText(/a month/)).toBeInTheDocument();
  });

  it("updates rent when a locality preset is chosen", () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText("Start from a locality"), { target: { value: "Jankipuram" } });
    expect(screen.getByLabelText("Monthly rent")).toHaveValue(15000);
  });

  it("shows a validation message instead of results for bad input", () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText("Tenure"), { target: { value: "45" } });
    expect(screen.getByText("Use 1–30 whole years.")).toBeInTheDocument();
    expect(screen.getByText(/Fix the highlighted fields/)).toBeInTheDocument();
  });

  it("saves a scenario for comparison", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: "Save this scenario" }));
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
});
