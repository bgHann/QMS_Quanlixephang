import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import RoomDisplayScreen from "./RoomDisplayScreen";
import RoomDisplayScreenPage from "./RoomDisplayScreenPage";

describe("RoomDisplayScreen", () => {
  test("renders fixed 1920x1080 and 1080x1920 room tracking boards", () => {
    const { rerender } = render(
      <RoomDisplayScreen
        variant="1920x1080"
        activeRooms={[
          {
            id: "r1",
            roomName: "Phòng số 11",
            numbers: ["301001", "301002"],
          },
        ]}
        waitingRooms={[
          {
            id: "rw1",
            roomName: "Phòng số 12",
            currentNumber: "301003",
            queueNumbers: ["301004", "301005"],
          },
        ]}
      />,
    );

    expect(screen.getByText("Tây Thạnh")).toBeInTheDocument();
    expect(screen.getByText("THEO DÕI GỌI SỐ")).toBeInTheDocument();
    expect(screen.getByText("Phòng số 11")).toBeInTheDocument();
    expect(screen.getByText("301001")).toBeInTheDocument();
    expect(screen.getByText("301002")).toBeInTheDocument();
    expect(screen.getByText("Phòng số 12")).toBeInTheDocument();
    expect(screen.getByText("301003")).toBeInTheDocument();
    expect(screen.getByText("301004").className).toContain("queueNext");
    expect(screen.getByText("301005").className).toContain("queueMuted");
    expect(screen.getByText("Hàng chờ")).toBeInTheDocument();
    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ - PHÒNG (1920x1080)").className,
    ).toContain("size1920x1080");

    rerender(<RoomDisplayScreen variant="1080x1920" />);
    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ - PHÒNG (1080x1920)").className,
    ).toContain("size1080x1920");
    expect(screen.getAllByText("Hàng chờ")).toHaveLength(6);
  });

  test("RoomDisplayScreenPage renders both HD sizes by default and filters by query param", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/screens/room-display"]}>
        <RoomDisplayScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ - PHÒNG (1080x1920)"),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ - PHÒNG (1920x1080)"),
    ).toBeInTheDocument();

    unmount();

    render(
      <MemoryRouter initialEntries={["/screens/room-display?layout=1080x1920"]}>
        <RoomDisplayScreenPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByLabelText("THEO DÕI GỌI SỐ - PHÒNG (1080x1920)"),
    ).toBeInTheDocument();
    expect(
      screen.queryByLabelText("THEO DÕI GỌI SỐ - PHÒNG (1920x1080)"),
    ).not.toBeInTheDocument();
  });
});
