import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CounterClosedScreen from "./CounterClosedScreen";
import CounterClosedScreenPage from "./CounterClosedScreenPage";

describe("CounterClosedScreen", () => {
  test("renders fixed 800x500 landscape, 500x800 portrait, and 800x500 single (1 SO) variants", () => {
    const { rerender } = render(<CounterClosedScreen variant="landscape" />);

    expect(
      screen.getByText("ỦY BAN NHÂN DÂN THÀNH PHỐ HỒ CHÍ MINH"),
    ).toBeInTheDocument();
    expect(screen.getByText("PHƯỜNG TÂY THẠNH")).toBeInTheDocument();
    expect(screen.getByText("QUẦY 1")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "QUẦY ĐÃ ĐÓNG" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Câu biểu ngữ ở đây")).toBeInTheDocument();
    expect(screen.getByText("Powered by Alta Software")).toBeInTheDocument();
    expect(
      screen.getByLabelText("QUẦY 1 - QUẦY ĐÃ ĐÓNG (800x500)").className,
    ).toContain("landscape");

    rerender(<CounterClosedScreen variant="portrait" />);
    expect(
      screen.getByLabelText("QUẦY 1 - QUẦY ĐÃ ĐÓNG (500x800)").className,
    ).toContain("portrait");

    rerender(<CounterClosedScreen variant="single" />);
    expect(
      screen.getByLabelText("1 SỐ - QUẦY ĐÃ ĐÓNG (800x500)").className,
    ).toContain("single");
    expect(screen.queryByText("QUẦY 1")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Powered by Alta Software"),
    ).not.toBeInTheDocument();
  });

  test("CounterClosedScreenPage renders all three screens by default and filters by query param", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/screens/counter-closed"]}>
        <CounterClosedScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("QUẦY 1 - QUẦY ĐÃ ĐÓNG (500x800)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("QUẦY 1 - QUẦY ĐÃ ĐÓNG (800x500)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("1 SỐ - QUẦY ĐÃ ĐÓNG (800x500)"),
    ).toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={["/screens/counter-closed?layout=single"]}>
        <CounterClosedScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("1 SỐ - QUẦY ĐÃ ĐÓNG (800x500)"),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("QUẦY 1 - QUẦY ĐÃ ĐÓNG (500x800)"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText("QUẦY 1 - QUẦY ĐÃ ĐÓNG (800x500)"),
    ).not.toBeInTheDocument();
  });
});
