import type { ThemeId } from "tabletop-ui";
import {
  Avatar,
  Badge,
  Button,
  Modal,
  Sheet,
  SheetBody,
  SheetHead,
  Switch,
} from "tabletop-ui/react";
import type { TableSeat } from "./tableAdapter";

export interface VictoryModalProps {
  readonly open: boolean;
  readonly winner: TableSeat | null;
  readonly players: readonly TableSeat[];
  readonly localPlayerId: string;
  readonly turnNumber: number;
  readonly isOnline?: boolean;
  readonly isHost?: boolean;
  readonly onNewGame: () => void;
  readonly onReturnToLobby: () => void;
  readonly onLeaveRoom?: () => void;
}

export function VictoryModal({
  open,
  winner,
  players,
  localPlayerId,
  turnNumber,
  isOnline = false,
  isHost = true,
  onNewGame,
  onReturnToLobby,
  onLeaveRoom,
}: VictoryModalProps) {
  const humanWon = winner?.id === localPlayerId;

  return (
    <Modal
      open={open}
      onClose={onNewGame}
      label="Kết quả ván đấu"
      closeOnBackdrop={false}
      closeOnEscape={false}
    >
      <Sheet size="sm">
        <SheetHead tone={humanWon ? "primary" : "dark"}>
          <h2>{humanWon ? "Viên Mãn!" : "Kết Thúc Ván"}</h2>
        </SheetHead>

        <SheetBody className="text-ink">
          {winner ? (
            <div className="flex items-center gap-3">
              <Avatar
                avatarId={winner.avatarId}
                seatIndex={winner.seatIndex}
                size="lg"
                label={winner.name}
              />
              <div className="flex flex-col gap-1">
                <strong className="font-bold">
                  {humanWon ? "Bạn đã xuất hết bài!" : `${winner.name} đạt Viên Mãn`}
                </strong>
                <span className="num">Tổng số lượt: {turnNumber}</span>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            {players.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-2">
                <span className="font-semibold">{p.name}</span>
                <Badge variant={p.handCount === 0 ? "good" : "neutral"} className="num">
                  {p.handCount} lá
                </Badge>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {!isOnline || isHost ? (
              <>
                <Button variant="primary" wide onClick={onNewGame}>
                  Chơi Ván Mới
                </Button>
                <Button variant="ghost" size="sm" wide onClick={onReturnToLobby}>
                  {isOnline ? "Về Phòng Chờ" : "Về Sảnh Chờ"}
                </Button>
              </>
            ) : (
              <p className="text-center font-semibold">
                Đang chờ Chủ phòng mở ván mới...
              </p>
            )}
            {isOnline && onLeaveRoom ? (
              <Button variant="link" size="sm" wide onClick={onLeaveRoom}>
                Rời Phòng
              </Button>
            ) : null}
          </div>
        </SheetBody>
      </Sheet>
    </Modal>
  );
}

export interface SettingsModalProps {
  readonly open: boolean;
  readonly playerCount: number;
  readonly roomId?: string | null;
  readonly isOnline?: boolean;
  readonly isHost?: boolean;
  readonly stackingEnabled: boolean;
  readonly themeId: ThemeId;
  readonly muted: boolean;
  readonly hapticsOn: boolean;
  readonly onClose: () => void;
  readonly onToggleTheme: () => void;
  readonly onToggleMute: (nextMuted: boolean) => void;
  readonly onToggleHaptics: (nextEnabled: boolean) => void;
  readonly onRestart: () => void;
  readonly onReturnToLobby: () => void;
  readonly onLeaveRoom?: () => void;
}

export function SettingsModal({
  open,
  playerCount,
  roomId = null,
  isOnline = false,
  isHost = true,
  stackingEnabled,
  themeId,
  muted,
  hapticsOn,
  onClose,
  onToggleTheme,
  onToggleMute,
  onToggleHaptics,
  onRestart,
  onReturnToLobby,
  onLeaveRoom,
}: SettingsModalProps) {
  const lobbyLabel = isOnline ? "Phòng chờ" : "Sảnh chờ";
  return (
    <Modal open={open} onClose={onClose} label="Cài đặt">
      <Sheet size="sm">
        <SheetHead tone="dark">
          <h2>Cài Đặt Bàn Đấu</h2>
        </SheetHead>

        <SheetBody className="text-ink">
          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold">{isOnline ? "Phòng chơi" : "Số người chơi"}</span>
            <Badge variant="neutral" className="num">
              {isOnline && roomId
                ? `${roomId} · ${playerCount} người`
                : `${playerCount} người · Đổi ở Sảnh chờ`}
            </Badge>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold">Luật cộng dồn</span>
            <Badge variant={stackingEnabled ? "good" : "neutral"}>
              {stackingEnabled ? `Bật · Đổi ở ${lobbyLabel}` : `Tắt · Đổi ở ${lobbyLabel}`}
            </Badge>
          </div>

          <Switch
            checked={!muted}
            onChange={(soundOn) => onToggleMute(!soundOn)}
            label="Âm thanh hiệu ứng"
            hint="WebAudio tổng hợp không cần tải file"
          />

          <Switch
            checked={hapticsOn}
            onChange={onToggleHaptics}
            label="Rung phản hồi (Haptics)"
            hint="Rung nhẹ khi chọn bài hoặc trúng chiêu"
          />

          <div className="flex items-center justify-between gap-3">
            <span className="font-semibold">Giao diện bàn</span>
            <Button variant="gold" size="sm" onClick={onToggleTheme}>
              {themeId === "saigon" ? "Saigon Retro" : "Jade Imperial"}
            </Button>
          </div>

          <div className="flex flex-col gap-2">
            {!isOnline ? (
              <>
                <Button variant="primary" wide onClick={onRestart}>
                  Chơi Lại Ván Mới
                </Button>
                <Button variant="ghost" size="sm" wide onClick={onReturnToLobby}>
                  Về Sảnh Chờ
                </Button>
              </>
            ) : (
              <>
                {isHost ? (
                  <Button variant="ghost" size="sm" wide onClick={onReturnToLobby}>
                    Về Phòng Chờ
                  </Button>
                ) : null}
                {onLeaveRoom ? (
                  <Button variant="danger" size="sm" wide onClick={onLeaveRoom}>
                    Rời Phòng
                  </Button>
                ) : null}
              </>
            )}
            <Button variant="link" size="sm" wide onClick={onClose}>
              Tiếp Tục Ván Đấu
            </Button>
          </div>
        </SheetBody>
      </Sheet>
    </Modal>
  );
}

export function RulesModal({
  open,
  onClose,
}: {
  readonly open: boolean;
  readonly onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} label="Luật chơi Tứ Linh Quy Nguyên">
      <Sheet size="sm">
        <SheetHead tone="dark">
          <h2>Luật Chơi Cơ Bản</h2>
        </SheetHead>

        <SheetBody className="text-ink">
          <div className="flex flex-col gap-2">
            <p>
              Hỗ trợ <strong>2–6 người chơi</strong> (chuẩn 1 bộ 108 lá, mặc định 4 người). Đánh bài cùng hệ Tứ Linh (Long · Phụng · Lân · Quy) hoặc cùng số / ký hiệu với lá trên bàn.
            </p>
            <p>
              <strong>Rút bài:</strong> Chạm nọc bài để rút 1 lá trong lượt của bạn (kể cả khi đang có lá hợp lệ). Nếu lá vừa rút đánh được, bạn có thể đánh ngay hoặc bấm Bỏ lượt.
            </p>
            <p>
              <strong>Định Thân (⊘):</strong> Mất lượt người kế tiếp.
            </p>
            <p>
              <strong>Đảo Cực (⇄):</strong> Đảo chiều vòng đánh (bàn 2 người có tác dụng như Định Thân).
            </p>
            <p>
              <strong>Song Chưởng (+2):</strong> Khi bật cộng dồn (mặc định), chuyển +2 vào chuỗi phạt cho người kế tiếp; khi tắt cộng dồn, người kế rút 2 lá và mất lượt.
            </p>
            <p>
              <strong>Hoán Khí / Linh Bạo (+4):</strong> Đổi hệ tùy ý; Linh Bạo cộng dồn +4 sang người kế tiếp (hoặc buộc rút 4 lá và mất lượt khi tắt cộng dồn).
            </p>
            <p>
              <strong>Cộng dồn (+2 / +4):</strong> Bật/tắt ở Sảnh chờ. Khi đang có chuỗi phạt: <strong>+2</strong> đè <strong>+2</strong> (mọi hệ); <strong>+4</strong> đè cả <strong>+2</strong> và <strong>+4</strong>; <strong>+2</strong> chỉ đè được <strong>+4</strong> khi <strong>cùng hệ Tứ Linh</strong> đang chọn. Không đè hoặc bấm <strong>Nhận phạt</strong> sẽ rút toàn bộ lá cộng dồn và mất lượt.
            </p>
            <p>
              <strong>Độ Kiếp!:</strong> Bấm khi còn 2 lá (trước khi đánh) hoặc ngay khi còn 1 lá. Quên bấm và bị bắt (hoặc cố đánh lá cuối ở lượt nối tiếp) sẽ bị phạt +2 lá!
            </p>
          </div>
        </SheetBody>

        <div className="tl-modal-footer">
          <Button variant="primary" size="sm" wide onClick={onClose}>
            Đã Hiểu
          </Button>
        </div>
      </Sheet>
    </Modal>
  );
}
