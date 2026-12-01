import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MaintenanceScreen from "./MaintenanceScreen";
import MaintenanceScreenPage from "./MaintenanceScreenPage";

describe("MaintenanceScreen", () => {
  test("renders fixed 800x500, 500x800, 1920x1080, and 1080x1920 variants", () => {
    const { rerender } = render(<MaintenanceScreen variant="800x500" />);

    expect(
      screen.getByRole("heading", { name: "Màn hình đang được bảo trì" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Hệ thống tạm thời ngừng hoạt động để nâng cấp."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Vui lòng quay lại sau, xin cảm ơn sự thông cảm."),
    ).toBeInTheDocument();
    expect(screen.getByText("Powered by Alta Software")).toBeInTheDocument();
    expect(screen.getByAltText("QMS Logo")).toBeInTheDocument();
    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (800x500)").className,
    ).toContain("size800x500");

    rerender(<MaintenanceScreen variant="500x800" />);
    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (500x800)").className,
    ).toContain("size500x800");

    rerender(<MaintenanceScreen variant="1920x1080" />);
    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (1920x1080)")
        .className,
    ).toContain("size1920x1080");

    rerender(<MaintenanceScreen variant="1080x1920" />);
    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (1080x1920)")
        .className,
    ).toContain("size1080x1920");
  });

  test("MaintenanceScreenPage renders standard pair, HD pair, and filters by query param", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/screens/maintenance"]}>
        <MaintenanceScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (500x800)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (800x500)"),
    ).toBeInTheDocument();

    unmount();

    const { unmount: unmountHd } = render(
      <MemoryRouter initialEntries={["/screens/maintenance/hd"]}>
        <MaintenanceScreenPage group="hd" />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (1080x1920)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (1920x1080)"),
    ).toBeInTheDocument();

    unmountHd();

    render(
      <MemoryRouter initialEntries={["/screens/maintenance?layout=500x800"]}>
        <MaintenanceScreenPage />
      </MemoryRouter>,
    );
    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (500x800)"),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("Màn hình đang được bảo trì (800x500)"),
    ).not.toBeInTheDocument();
  });
});
