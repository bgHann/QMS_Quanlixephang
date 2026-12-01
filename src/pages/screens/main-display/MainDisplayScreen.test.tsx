import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MainDisplayScreen from "./MainDisplayScreen";
import MainDisplayScreenPage from "./MainDisplayScreenPage";

describe("MainDisplayScreen", () => {
  test("renders fixed 1920x1080 and 1080x1920 counter tracking boards", () => {
    const { rerender } = render(
      <MainDisplayScreen
        variant="1920x1080"
        activeItems={[
          {
            id: "a1",
            counterName: "Quầy 1",
            serviceName: "DỊCH VỤ HÀNH CHÍNH",
            ticketNumber: "201088",
          },
        ]}
        waitingItems={[
          {
            id: "w1",
            counterName: "Quầy 2",
            serviceName: "DỊCH VỤ ĐẤT ĐAI",
            ticketNumber: "201099",
          },
        ]}
      />,
    );

    expect(screen.getByText("Tây Thạnh")).toBeInTheDocument();
    expect(screen.getByText("THEO DÕI GỌI SỐ")).toBeInTheDocument();
    expect(screen.getByText("12:00")).toBeInTheDocument();
    expect(screen.getByText("Ngày 20, tháng 8, 2025")).toBeInTheDocument();
    expect(screen.getByText("Quầy 1")).toBeInTheDocument();
    expect(screen.getByText("201088")).toBeInTheDocument();
    expect(screen.getByText("201099")).toBeInTheDocument();
    expect(screen.getByText("Hàng chờ")).toBeInTheDocument();
    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ (1920x1080)").className,
    ).toContain("size1920x1080");

    rerender(<MainDisplayScreen variant="1080x1920" />);
    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ (1080x1920)").className,
    ).toContain("size1080x1920");
    expect(screen.getAllByText("Hàng chờ")).toHaveLength(6);
  });

  test("MainDisplayScreenPage renders both HD sizes by default and filters by query param", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/screens/main-display"]}>
        <MainDisplayScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ (1080x1920)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ (1920x1080)"),
    ).toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={["/screens/main-display?layout=1920x1080"]}>
        <MainDisplayScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ (1920x1080)"),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("THEO DÕI GỌI SỐ (1080x1920)"),
    ).not.toBeInTheDocument();
  });
});
