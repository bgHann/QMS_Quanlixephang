import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import CounterClosedScreen from "./CounterClosedScreen";
import CounterClosedScreenPage from "./CounterClosedScreenPage";

const HD_COUNTER_NAME =
  "Quầy Dịch Vụ Khách Hàng – Hỗ Trợ Thông Tin, Thanh Toán, Bảo Trì Thiết Bị và Giải Đáp Thắc Mắc Ngay";

describe("CounterClosedScreen", () => {
  test("renders fixed 800x500, 500x800, 800x500 single, 1920x1080, and 1080x1920 variants", () => {
    const { rerender } = render(<CounterClosedScreen variant="800x500" />);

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
    ).toContain("size800x500");

    rerender(<CounterClosedScreen variant="500x800" />);
    expect(
      screen.getByLabelText("QUẦY 1 - QUẦY ĐÃ ĐÓNG (500x800)").className,
    ).toContain("size500x800");

    rerender(<CounterClosedScreen variant="single" />);
    expect(
      screen.getByLabelText("1 SỐ - QUẦY ĐÃ ĐÓNG (800x500)").className,
    ).toContain("single");
    expect(screen.queryByText("QUẦY 1")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Powered by Alta Software"),
    ).not.toBeInTheDocument();

    rerender(<CounterClosedScreen variant="1920x1080" />);
    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - QUẦY ĐÃ ĐÓNG (1920x1080)`)
        .className,
    ).toContain("size1920x1080");
    expect(screen.getByText("QUẦY")).toBeInTheDocument();
    expect(screen.getByText(HD_COUNTER_NAME)).toBeInTheDocument();

    rerender(<CounterClosedScreen variant="1080x1920" />);
    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - QUẦY ĐÃ ĐÓNG (1080x1920)`)
        .className,
    ).toContain("size1080x1920");
  });

  test("CounterClosedScreenPage renders standard screens, HD pair, and filters by query param", () => {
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

    const { unmount: unmountHd } = render(
      <MemoryRouter initialEntries={["/screens/counter-closed/hd"]}>
        <CounterClosedScreenPage group="hd" />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - QUẦY ĐÃ ĐÓNG (1080x1920)`),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - QUẦY ĐÃ ĐÓNG (1920x1080)`),
    ).toBeInTheDocument();

    unmountHd();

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
