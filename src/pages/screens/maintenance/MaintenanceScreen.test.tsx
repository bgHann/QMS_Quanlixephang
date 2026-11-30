import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MaintenanceScreen from "./MaintenanceScreen";
import MaintenanceScreenPage from "./MaintenanceScreenPage";

describe("MaintenanceScreen", () => {
  test("renders fixed 800x500 landscape and 500x800 portrait variants", () => {
    const { rerender } = render(<MaintenanceScreen variant="landscape" />);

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
    ).toContain("landscape");

    rerender(<MaintenanceScreen variant="portrait" />);
    expect(
      screen.getByLabelText("Màn hình đang được bảo trì (500x800)").className,
    ).toContain("portrait");
  });

  test("MaintenanceScreenPage renders both screens by default and filters by variant or query param", () => {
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

    render(
      <MemoryRouter initialEntries={["/screens/maintenance?layout=portrait"]}>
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
