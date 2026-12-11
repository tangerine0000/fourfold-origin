import { ICON_GEAR, ICON_HELP, ICON_SOUND_OFF, ICON_SOUND_ON } from "tabletop-ui/assets";
import { IconButton } from "tabletop-ui/react";

export interface TopBarProps {
  readonly playerCount: number;
  readonly roomId?: string | null;
  readonly turnSecondsLeft?: number | null;
  readonly muted: boolean;
  readonly onToggleMute: () => void;
  readonly onOpenGallery: () => void;
  readonly onOpenRules: () => void;
  readonly onOpenSettings: () => void;
}

export function TopBar({
  playerCount,
  roomId = null,
  turnSecondsLeft = null,
  muted,
  onToggleMute,
  onOpenGallery,
  onOpenRules,
  onOpenSettings,
}: TopBarProps) {
  return (
    <header className="tl-tier-top">
      <div className="tl-header-bar">
        <div className="flex items-center gap-2 min-w-0">
          <h1 className="font-title-poster tl-brand-title uppercase truncate">
            Tứ Linh Quy Nguyên
          </h1>
          {roomId ? (
            <span className="tl-room-pill num" aria-label={`Mã phòng ${roomId}`}>
              {roomId}
            </span>
          ) : (
            <span
              className="tl-seat-count-pill"
              aria-label={`Số người chơi: ${playerCount} người`}
            >
              <b className="num">{playerCount}</b> người
            </span>
          )}
          {turnSecondsLeft !== null ? (
            <span
              className="tl-turn-pill num"
              data-urgent={turnSecondsLeft <= 10 ? "true" : "false"}
              aria-label={`Thời gian lượt còn ${turnSecondsLeft} giây`}
            >
              {turnSecondsLeft}s
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 tl-topbar-actions">
          <IconButton label="Xem các lá bài" tone="on-color" onClick={onOpenGallery}>
            <span className="tl-icon-inline" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <rect
                  x="4"
                  y="6"
                  width="10"
                  height="14"
                  rx="2"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <rect
                  x="10"
                  y="4"
                  width="10"
                  height="14"
                  rx="2"
                  fill="var(--table-deep)"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            </span>
          </IconButton>
          <IconButton
            label={muted ? "Bật âm thanh" : "Tắt âm thanh"}
            tone="on-color"
            onClick={onToggleMute}
          >
            <span
              className="tl-icon-inline"
              dangerouslySetInnerHTML={{ __html: muted ? ICON_SOUND_OFF : ICON_SOUND_ON }}
            />
          </IconButton>
          <IconButton label="Luật chơi" tone="on-color" onClick={onOpenRules}>
            <span
              className="tl-icon-inline"
              dangerouslySetInnerHTML={{ __html: ICON_HELP }}
            />
          </IconButton>
          <IconButton label="Cài đặt" tone="on-color" onClick={onOpenSettings}>
            <span
              className="tl-icon-inline"
              dangerouslySetInnerHTML={{ __html: ICON_GEAR }}
            />
          </IconButton>
        </div>
      </div>
    </header>
  );
}
