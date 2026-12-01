import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MultiNumberScreen from "./MultiNumberScreen";
import MultiNumberScreenPage from "./MultiNumberScreenPage";

const HD_COUNTER_NAME =
  "Quầy Dịch Vụ Khách Hàng – Hỗ Trợ Thông Tin, Thanh Toán, Bảo Trì Thiết Bị và Giải Đáp Thắc Mắc Ngay";

describe("MultiNumberScreen", () => {
  test("renders fixed 800x500, 500x800, 1920x1080, and 1080x1920 variants", () => {
    const { rerender } = render(
      <MultiNumberScreen
        variant="800x500"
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

    const screen800x500 = screen.getByLabelText("QUẦY 1 - NHIỀU SỐ (800x500)");
    expect(screen800x500.className).toContain("size800x500");
    expect(screen800x500.getAttribute("data-tone")).toBe("orange");

    rerender(<MultiNumberScreen variant="500x800" />);
    expect(
      screen.getByLabelText("QUẦY 1 - NHIỀU SỐ (500x800)").className,
    ).toContain("size500x800");

    rerender(
      <MultiNumberScreen
        variant="1920x1080"
        numbers={["201001", "201002", "201003", "201004", "201005", "201006", "201007", "201008", "201009"]}
        waitingNumbers={["201010", "201011", "201012", "201013", "201014", "201015"]}
      />,
    );
    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - NHIỀU SỐ (1920x1080)`)
        .className,
    ).toContain("size1920x1080");
    expect(screen.getByText("QUẦY")).toBeInTheDocument();
    expect(screen.getByText(HD_COUNTER_NAME)).toBeInTheDocument();
    expect(screen.getByText("201009")).toBeInTheDocument();
    expect(screen.getByText("Hàng chờ")).toBeInTheDocument();
    expect(screen.getByText("201010").className).toContain("waitingNext");
    expect(screen.getByText("201015")).toBeInTheDocument();

    rerender(<MultiNumberScreen variant="1080x1920" />);
    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - NHIỀU SỐ (1080x1920)`)
        .className,
    ).toContain("size1080x1920");
    expect(screen.getByText("Hàng chờ")).toBeInTheDocument();
  });

  test("MultiNumberScreenPage renders standard pair, HD pair, and filters by query param", () => {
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

    const { unmount: unmountHd } = render(
      <MemoryRouter initialEntries={["/screens/multi-number/hd"]}>
        <MultiNumberScreenPage group="hd" />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - NHIỀU SỐ (1080x1920)`),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - NHIỀU SỐ (1920x1080)`),
    ).toBeInTheDocument();

    unmountHd();

    render(
      <MemoryRouter initialEntries={["/screens/multi-number?layout=500x800"]}>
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
