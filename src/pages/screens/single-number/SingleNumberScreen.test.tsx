import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SingleNumberScreen from "./SingleNumberScreen";
import SingleNumberScreenPage from "./SingleNumberScreenPage";

const HD_COUNTER_NAME =
  "Quầy Dịch Vụ Khách Hàng – Hỗ Trợ Thông Tin, Thanh Toán, Bảo Trì Thiết Bị và Giải Đáp Thắc Mắc Ngay";

describe("SingleNumberScreen", () => {
  test("renders fixed 800x500, 500x800, 800x500 compact, 1920x1080, and 1080x1920 variants", () => {
    const { rerender } = render(
      <SingleNumberScreen variant="800x500" ticketNumber="00010009" />,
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

    const screen800x500 = screen.getByLabelText("QUẦY 1 - 1 SỐ (800x500)");
    expect(screen800x500.className).toContain("size800x500");
    expect(screen800x500.getAttribute("data-tone")).toBe("orange");

    rerender(<SingleNumberScreen variant="500x800" />);
    expect(
      screen.getByLabelText("QUẦY 1 - 1 SỐ (500x800)").className,
    ).toContain("size500x800");

    rerender(<SingleNumberScreen variant="single" ticketNumber="00010010" />);
    expect(
      screen.getByLabelText("1 SỐ - 1 SỐ (800x500)").className,
    ).toContain("single");
    expect(screen.getByText("00010010")).toBeInTheDocument();
    expect(screen.queryByText("QUẦY 1")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Powered by Alta Software"),
    ).not.toBeInTheDocument();

    rerender(
      <SingleNumberScreen
        variant="1920x1080"
        ticketNumber="201001"
        waitingNumbers={["201002", "201003", "201004", "201005", "201006", "201007"]}
      />,
    );
    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - 1 SỐ (1920x1080)`).className,
    ).toContain("size1920x1080");
    expect(screen.getByText("QUẦY")).toBeInTheDocument();
    expect(screen.getByText(HD_COUNTER_NAME)).toBeInTheDocument();
    expect(screen.getByText("201001")).toBeInTheDocument();
    expect(screen.getByText("Hàng chờ")).toBeInTheDocument();
    expect(screen.getByText("201002").className).toContain("waitingNext");
    expect(screen.getByText("201007")).toBeInTheDocument();

    rerender(<SingleNumberScreen variant="1080x1920" />);
    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - 1 SỐ (1080x1920)`).className,
    ).toContain("size1080x1920");
    expect(screen.getByText("Hàng chờ")).toBeInTheDocument();
  });

  test("SingleNumberScreenPage renders standard screens, HD pair, and filters by query param", () => {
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

    const { unmount: unmountHd } = render(
      <MemoryRouter initialEntries={["/screens/single-number/hd"]}>
        <SingleNumberScreenPage group="hd" />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - 1 SỐ (1080x1920)`),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(`${HD_COUNTER_NAME} - 1 SỐ (1920x1080)`),
    ).toBeInTheDocument();

    unmountHd();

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
