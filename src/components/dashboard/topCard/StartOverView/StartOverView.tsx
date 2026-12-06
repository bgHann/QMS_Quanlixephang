import type { CSSProperties } from "react";
import StartCart, { type ColorVariant } from "../StartCart/StartCart";
import {
  Clipboard,
  ClipboardCheck,
  ClipboardMinus,
  ClipboardX,
  type LucideIcon,
} from "lucide-react";
import type {
  TicketStatusResponse,
  TicketTrendReponse,
  TopCardResponse,
} from "../../../../types/dashbroad";

interface StartOverViewProps {
  tickets: TicketStatusResponse | null;
  loading: boolean;
  error: string;
  percent: TicketTrendReponse | null;
}

interface CardItem {
  id: number;
  title: string;
  data: TopCardResponse;
  icon: LucideIcon;
  colorVariant: ColorVariant;
}

export default function StartOverView({
  tickets,
  loading,
  error,
  percent,
}: StartOverViewProps) {
  // tạo danh sách card từ dữ liệu api
  const cards: CardItem[] = [
    {
      id: 1,
      title: "Số thứ tự đã cấp",
      data: {
        total: tickets?.totalIssued ?? 0,
        percentage: percent?.percentIssued,
      },
      icon: Clipboard,
      colorVariant: "blue",
    },
    {
      id: 2,
      title: "Số thứ tự đang chờ",
      data: {
        total: tickets?.totalWaiting ?? 0,
        percentage: percent?.percentWaiting,
      },
      icon: ClipboardMinus,
      colorVariant: "orange",
    },
    {
      id: 3,
      title: "Số thứ tự đã sử dụng",
      data: {
        total: tickets?.totalUsed ?? 0,
        percentage: percent?.percentUsed,
      },
      icon: ClipboardCheck,
      colorVariant: "green",
    },
    {
      id: 4,
      title: "Số thứ tự đã bỏ qua",
      data: {
        total: tickets?.totalSkipped ?? 0,
        percentage: percent?.percentSkipped,
      },
      icon: ClipboardX,
      colorVariant: "purple",
    },
  ];

  const containerStyle: CSSProperties = {
    display: "flex",
    gap: "16px",
    flexWrap: "wrap",
  };

  if (loading) {
    return <p>Đang tải dữ liệu thống kê...</p>;
  }

  if (error) {
    return <p role="alert">{error}</p>;
  }

  return (
    <div style={containerStyle}>
      {cards.map((card) => (
        <StartCart
          key={card.id}
          title={card.title}
          value={card.data.total}
          percent={card.data.percentage ?? 10}
          iconRight={card.icon}
          colorVariant={card.colorVariant}
        />
      ))}
    </div>
  );
}
