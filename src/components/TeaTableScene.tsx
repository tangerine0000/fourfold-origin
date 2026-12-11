import { Avatar, Badge } from "tabletop-ui/react";
import type { PublicSeatView } from "../protocol";

export interface TeaTableSceneProps {
  readonly seats: readonly PublicSeatView[];
  readonly maxSeats: number;
  readonly hostId: string;
  readonly playerId: string;
}

export function TeaTableScene({
  seats,
  maxSeats,
  hostId,
  playerId,
}: TeaTableSceneProps) {
  const totalSlots = Math.max(maxSeats, seats.length);

  return (
    <div
      className="tl-tea-scene"
      data-dense={totalSlots > 4 ? "true" : "false"}
      aria-label="Bàn trà đá phòng chờ"
    >
      <div className="tl-tea-mat" aria-hidden="true" />
      <div className="tl-tea-table" aria-hidden="true">
        <div className="tl-tea-tray">
          <span className="tl-tea-cup" />
          <span className="tl-tea-cup" />
        </div>
      </div>

      {Array.from({ length: totalSlots }, (_, slotIdx) => {
        const seat = seats[slotIdx];
        if (!seat) {
          return (
            <div
              key={`empty-${slotIdx}`}
              className="tl-tea-seat"
              data-seats={totalSlots}
              data-seat={slotIdx}
              data-empty="true"
            >
              <div className="tl-tea-stool" aria-hidden="true" />
              <span className="tl-tea-empty-label">Ghế {slotIdx + 1}</span>
            </div>
          );
        }

        const isMe = seat.id === playerId;
        const isHost = seat.id === hostId;
        const isOffline = !seat.isBot && !seat.isConnected;

        let badgeVariant: "warn" | "neutral" | "good" | "dark" | null = null;
        let badgeLabel: string | null = null;
        if (isOffline) {
          badgeVariant = "neutral";
          badgeLabel = "Ngoại tuyến";
        } else if (isHost) {
          badgeVariant = "warn";
          badgeLabel = "Chủ phòng";
        } else if (seat.isBot) {
          badgeVariant = "dark";
          badgeLabel = "Máy";
        } else if (seat.ready) {
          badgeVariant = "good";
          badgeLabel = "Sẵn sàng";
        } else if (isMe) {
          badgeVariant = "neutral";
          badgeLabel = "Bạn";
        }

        return (
          <div
            key={seat.id}
            className="tl-tea-seat"
            data-seats={totalSlots}
            data-seat={slotIdx}
            data-seat-index={seat.seatIndex}
            data-offline={isOffline ? "true" : "false"}
          >
            <div className="tl-tea-seat-fig">
              <div className="tl-tea-stool" aria-hidden="true" />
              <div className="tl-tea-fig-face">
                <Avatar
                  avatarId={seat.avatarId}
                  seatIndex={seat.seatIndex}
                  size="sm"
                  out={isOffline}
                  label={seat.name}
                />
              </div>
              {!isHost && (seat.isBot || seat.isConnected) ? (
                <div
                  className="tl-tea-glass"
                  data-ready={seat.ready ? "true" : "false"}
                  aria-hidden="true"
                >
                  <span className="tl-tea-liquid" />
                </div>
              ) : null}
            </div>

            <span className="tl-tea-name">{seat.name}</span>
            {badgeVariant && badgeLabel ? (
              <Badge variant={badgeVariant}>{badgeLabel}</Badge>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
