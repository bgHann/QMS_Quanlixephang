import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CounterPausedScreen from "./CounterPausedScreen";
import CounterPausedScreenPage from "./CounterPausedScreenPage";

describe("CounterPausedScreen", () => {
  test("renders fixed 800x500 landscape, 500x800 portrait, and 800x500 single (1 SO) variants", () => {
    const { rerender } = render(<CounterPausedScreen variant="landscape" />);

    expect(
      screen.getByText("ỦY BAN NHÂN DÂN THÀNH PHỐ HỒ CHÍ MINH"),
    ).toBeInTheDocument();
    expect(screen.getByText("PHƯỜNG TÂY THẠNH")).toBeInTheDocument();
    expect(screen.getByText("QUẦY 1")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "TẠM ĐÓNG" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Câu biểu ngữ ở đây")).toBeInTheDocument();
    expect(screen.getByText("Powered by Alta Software")).toBeInTheDocument();

    const landscapeEl = screen.getByLabelText("QUẦY 1 - TẠM ĐÓNG (800x500)");
    expect(landscapeEl.className).toContain("landscape");
    expect(landscapeEl.getAttribute("data-tone")).toBe("orange");

    rerender(<CounterPausedScreen variant="portrait" />);
    expect(
      screen.getByLabelText("QUẦY 1 - TẠM ĐÓNG (500x800)").className,
    ).toContain("portrait");

    rerender(<CounterPausedScreen variant="single" />);
    expect(
      screen.getByLabelText("1 SỐ - TẠM ĐÓNG (800x500)").className,
    ).toContain("single");
    expect(screen.queryByText("QUẦY 1")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Powered by Alta Software"),
    ).not.toBeInTheDocument();
  });

  test("CounterPausedScreenPage renders all three screens by default and filters by query param", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/screens/counter-paused"]}>
        <CounterPausedScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("QUẦY 1 - TẠM ĐÓNG (500x800)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("QUẦY 1 - TẠM ĐÓNG (800x500)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("1 SỐ - TẠM ĐÓNG (800x500)"),
    ).toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={["/screens/counter-paused?layout=portrait"]}>
        <CounterPausedScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("QUẦY 1 - TẠM ĐÓNG (500x800)"),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("QUẦY 1 - TẠM ĐÓNG (800x500)"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText("1 SỐ - TẠM ĐÓNG (800x500)"),
    ).not.toBeInTheDocument();
  });
});
