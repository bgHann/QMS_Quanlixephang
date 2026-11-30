import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SingleNumberScreen from "./SingleNumberScreen";
import SingleNumberScreenPage from "./SingleNumberScreenPage";

describe("SingleNumberScreen", () => {
  test("renders fixed 800x500 landscape, 500x800 portrait, and 800x500 compact variants", () => {
    const { rerender } = render(
      <SingleNumberScreen variant="landscape" ticketNumber="00010009" />,
    );

    expect(
      screen.getByText("ỦY BAN NHÂN DÂN THÀNH PHỐ HỒ CHÍ MINH"),
    ).toBeInTheDocument();
    expect(screen.getByText("PHƯỜNG TÂY THẠNH")).toBeInTheDocument();
    expect(screen.getByText("QUẦY 1")).toBeInTheDocument();
    expect(screen.getByText("SỐ THỨ TỰ")).toBeInTheDocument();
    expect(screen.getByText("00010009")).toBeInTheDocument();
    expect(screen.getByText("Câu biểu ngữ ở đây")).toBeInTheDocument();
    expect(screen.getByText("Powered by Alta Software")).toBeInTheDocument();

    const landscapeEl = screen.getByLabelText("QUẦY 1 - 1 SỐ (800x500)");
    expect(landscapeEl.className).toContain("landscape");
    expect(landscapeEl.getAttribute("data-tone")).toBe("orange");

    rerender(<SingleNumberScreen variant="portrait" />);
    expect(
      screen.getByLabelText("QUẦY 1 - 1 SỐ (500x800)").className,
    ).toContain("portrait");

    rerender(<SingleNumberScreen variant="single" ticketNumber="00010010" />);
    expect(
      screen.getByLabelText("1 SỐ - 1 SỐ (800x500)").className,
    ).toContain("single");
    expect(screen.getByText("00010010")).toBeInTheDocument();
    expect(screen.queryByText("QUẦY 1")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Powered by Alta Software"),
    ).not.toBeInTheDocument();
  });

  test("SingleNumberScreenPage renders all three screens by default and filters by query param", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/screens/single-number"]}>
        <SingleNumberScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("QUẦY 1 - 1 SỐ (500x800)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("QUẦY 1 - 1 SỐ (800x500)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("1 SỐ - 1 SỐ (800x500)"),
    ).toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={["/screens/single-number?layout=single"]}>
        <SingleNumberScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("1 SỐ - 1 SỐ (800x500)"),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("QUẦY 1 - 1 SỐ (500x800)"),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText("QUẦY 1 - 1 SỐ (800x500)"),
    ).not.toBeInTheDocument();
  });
});
