import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MultiNumberScreen from "./MultiNumberScreen";
import MultiNumberScreenPage from "./MultiNumberScreenPage";

describe("MultiNumberScreen", () => {
  test("renders fixed 800x500 landscape and 500x800 portrait variants with three numbers", () => {
    const { rerender } = render(
      <MultiNumberScreen
        variant="landscape"
        numbers={["00010001", "00010002", "00010003"]}
      />,
    );

    expect(
      screen.getByText("ỦY BAN NHÂN DÂN THÀNH PHỐ HỒ CHÍ MINH"),
    ).toBeInTheDocument();
    expect(screen.getByText("PHƯỜNG TÂY THẠNH")).toBeInTheDocument();
    expect(screen.getByText("QUẦY 1")).toBeInTheDocument();
    expect(screen.getByText("SỐ THỨ TỰ")).toBeInTheDocument();
    expect(screen.getByText("00010001")).toBeInTheDocument();
    expect(screen.getByText("00010002")).toBeInTheDocument();
    expect(screen.getByText("00010003")).toBeInTheDocument();
    expect(screen.getByText("Câu biểu ngữ ở đây")).toBeInTheDocument();
    expect(screen.getByText("Powered by Alta Software")).toBeInTheDocument();

    const landscapeEl = screen.getByLabelText("QUẦY 1 - NHIỀU SỐ (800x500)");
    expect(landscapeEl.className).toContain("landscape");
    expect(landscapeEl.getAttribute("data-tone")).toBe("orange");

    rerender(<MultiNumberScreen variant="portrait" />);
    expect(
      screen.getByLabelText("QUẦY 1 - NHIỀU SỐ (500x800)").className,
    ).toContain("portrait");
  });

  test("MultiNumberScreenPage renders both screens by default and filters by query param", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/screens/multi-number"]}>
        <MultiNumberScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("QUẦY 1 - NHIỀU SỐ (500x800)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("QUẦY 1 - NHIỀU SỐ (800x500)"),
    ).toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={["/screens/multi-number?layout=portrait"]}>
        <MultiNumberScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("QUẦY 1 - NHIỀU SỐ (500x800)"),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("QUẦY 1 - NHIỀU SỐ (800x500)"),
    ).not.toBeInTheDocument();
  });
});
