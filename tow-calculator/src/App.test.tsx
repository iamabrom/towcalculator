import { describe, expect, test, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import App from "./App";

beforeEach(() => localStorage.clear());

describe("App", () => {
  test("renders the calculator", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: "Towing Calculator" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Generate Tow Report" })).toBeInTheDocument();
  });

  test("updates curb weight from GVWR and payload capacity", () => {
    const { container } = render(<App />);
    const inputs = container.querySelectorAll<HTMLInputElement>('input[type="number"]');
    // Inputs in page order: truck GVWR, GCWR, payload capacity, ...
    fireEvent.change(inputs[0], { target: { value: "7050" } });
    fireEvent.change(inputs[2], { target: { value: "1800" } });
    expect(screen.getByText("Curb Weight:").nextSibling).toHaveTextContent("5,250");
    expect(localStorage.getItem("truckGVWR")).toBe("7050");
  });
});
