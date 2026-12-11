import { useEffect, useId, useState } from "react";
import type { ThemeId } from "tabletop-ui";
import { AVATARS, AVATAR_THEMES, ICON_LEAVE, type AvatarThemeId } from "tabletop-ui/assets";
import {
  Avatar,
  Badge,
  Button,
  Chip,
  Sheet,
  SheetBody,
  SheetHead,
  Switch,
  Tab,
  Tabs,
  Toast,
  useRovingTabs,
} from "tabletop-ui/react";
import { MAX_PLAYERS } from "../engine";
import { allGuestsReady, type ClientMessage, type PublicRoomView } from "../protocol";
import { InviteCopyRow } from "./InviteCopyRow";
import { TeaTableScene } from "./TeaTableScene";

type WaitingTab = "rules" | "avatar";
const WR_TABS: readonly WaitingTab[] = ["rules", "avatar"];
const AVATAR_TAB_ORDER: readonly AvatarThemeId[] = ["animals", "saigon", "vehicles"];

export interface WaitingRoomProps {
  readonly roomId: string;
  readonly playerId: string | null;
  readonly view: PublicRoomView | null;
  readonly minPlayers: number;
  readonly error: string | null;
  readonly themeId: ThemeId;
  readonly muted: boolean;
  readonly hapticsOn: boolean;
  readonly onSend: (msg: ClientMessage) => void;
  readonly onSelectAvatar: (avatarId: string) => void;
  readonly onToggleTheme: () => void;
  readonly onToggleMute: (nextMuted: boolean) => void;
  readonly onToggleHaptics: (nextEnabled: boolean) => void;
  readonly onOpenRules: () => void;
  readonly onClearError: () => void;
  readonly onLeaveRoom: () => void;
}

export function WaitingRoom({
  roomId,
  playerId,
  view,
  minPlayers,
  error,
  themeId,
  muted,
  hapticsOn,
  onSend,
  onSelectAvatar,
  onToggleTheme,
  onToggleMute,
  onToggleHaptics,
  onOpenRules,
  onClearError,
  onLeaveRoom,
}: WaitingRoomProps) {
  const [activeTab, setActiveTab] = useState<WaitingTab>("rules");
  const [avatarTab, setAvatarTab] = useState<AvatarThemeId>("animals");
  const [pendingStart, setPendingStart] = useState(false);
  const baseId = useId();

  useEffect(() => {
    setPendingStart(false);
  }, [view?.stateRev, error]);

  useEffect(() => {
    if (!pendingStart) return;
    const timer = window.setTimeout(() => setPendingStart(false), 3000);
    return () => window.clearTimeout(timer);
  }, [pendingStart]);

  const { onKeyDown: onWrTabKeyDown } = useRovingTabs(WR_TABS, activeTab, setActiveTab);
  const { onKeyDown: onAvatarTabKeyDown } = useRovingTabs(
    AVATAR_TAB_ORDER,
    avatarTab,
    setAvatarTab
  );

  if (!view || !playerId) {
    return (
      <section className="tl-wr-stage" aria-label="Đang vào phòng chờ">
        <Sheet size="md" className="tl-wr-sheet">
          <SheetHead tone="light" className="tl-wr-head">
            <div className="tl-wr-head-left">
              <Badge variant="neutral">Đang kết nối</Badge>
              <h2>Phòng Chờ</h2>
            </div>
            <Button variant="ghost" size="sm" className="tl-wr-leave-btn" onClick={onLeaveRoom}>
              <span
                className="tl-icon-inline"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: ICON_LEAVE }}
              />
              <span>Rời phòng</span>
            </Button>
          </SheetHead>
          <SheetBody className="text-ink">
            <div className="tl-wr-loading" role="status" aria-live="polite">
              <span className="tl-wr-spinner" aria-hidden="true" />
              <strong>Đang kết nối vào phòng {roomId}...</strong>
              <p className="tl-sub-text">Vui lòng chờ trong giây lát.</p>
            </div>
          </SheetBody>
        </Sheet>
      </section>
    );
  }

  const isHost = view.hostId === playerId;
  const mySeat = view.seats.find((s) => s.id === playerId);
  const maxSeats = Math.max(view.config.maxPlayers, view.seats.length);
  const botCount = view.seats.filter((s) => s.isBot).length;
  const activeSeatCount = view.seats.filter((s) => s.isBot || s.isConnected).length;
  const guestsReady = allGuestsReady(view.seats, view.hostId);
  const canStart = activeSeatCount >= minPlayers && guestsReady;
  const seatCounts: number[] = [];
  for (let c = minPlayers; c <= MAX_PLAYERS; c += 1) {
    seatCounts.push(c);
  }

  const rulesTabId = `${baseId}-tab-rules`;
  const avatarTabId = `${baseId}-tab-avatar`;
  const visibleAvatars = AVATARS.filter((av) => av.themeId === avatarTab);

  return (
    <section className="tl-wr-stage" aria-label="Phòng chờ Tứ Linh Quy Nguyên">
      <Sheet size="lg" className="tl-wr-sheet">
        <SheetHead tone="light" className="tl-wr-head">
          <div className="tl-wr-head-left">
            <Badge variant="warn" className="num">
              Mã phòng: {view.roomId}
            </Badge>
            <h2>Phòng Chờ</h2>
          </div>
          <Button variant="ghost" size="sm" className="tl-wr-leave-btn" onClick={onLeaveRoom}>
            <span
              className="tl-icon-inline"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: ICON_LEAVE }}
            />
            <span>Rời phòng</span>
          </Button>
        </SheetHead>

        <div className="tl-wr-layout text-ink">
          <div className="tl-wr-left">
            <TeaTableScene
              seats={view.seats}
              maxSeats={maxSeats}
              hostId={view.hostId}
              playerId={playerId}
            />

            {!isHost ? (
              <Button
                variant={mySeat?.ready ? "gold" : "primary"}
                wide
                data-action="toggle-ready"
                aria-pressed={Boolean(mySeat?.ready)}
                onClick={() => onSend({ type: "ToggleReady" })}
              >
                {mySeat?.ready ? "Huỷ Sẵn Sàng" : "Sẵn Sàng"}
              </Button>
            ) : null}

            <InviteCopyRow roomId={view.roomId} />

            {error ? (
              <Toast variant="danger" closeLabel="Đóng" onClose={onClearError}>
                {error}
              </Toast>
            ) : null}
          </div>

          <div className="tl-wr-right">
            <Tabs
              size="sm"
              className="tl-tabs-bar"
              aria-label="Thiết lập phòng chờ"
              onKeyDown={onWrTabKeyDown}
            >
              <Tab
                id={rulesTabId}
                selected={activeTab === "rules"}
                onClick={() => setActiveTab("rules")}
              >
                Bàn đấu
              </Tab>
              <Tab
                id={avatarTabId}
                selected={activeTab === "avatar"}
                onClick={() => setActiveTab("avatar")}
              >
                Nhân vật
              </Tab>
            </Tabs>

            <div
              role="tabpanel"
              aria-labelledby={rulesTabId}
              hidden={activeTab !== "rules"}
              className="tl-wr-panel"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">Số ghế ({minPlayers}–{MAX_PLAYERS})</span>
                  {!isHost ? <Badge variant="neutral">Chỉ Chủ phòng đổi</Badge> : null}
                </div>
                <div className="grid grid-cols-5 gap-2" role="group" aria-label="Chọn số ghế">
                  {seatCounts.map((count) => (
                    <Chip
                      key={count}
                      size="sm"
                      selected={view.config.maxPlayers === count}
                      disabled={!isHost || count < view.seats.length}
                      onClick={() =>
                        onSend({ type: "ConfigureRoom", payload: { maxPlayers: count } })
                      }
                    >
                      <span className="num">{count}</span>
                    </Chip>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">Thể thức</span>
                  <Badge variant="gold">108 lá Cổ Điển</Badge>
                </div>
                <Button variant="link" size="sm" onClick={onOpenRules}>
                  Luật chơi
                </Button>
              </div>

              <Switch
                checked={view.config.stackingEnabled}
                disabled={!isHost}
                onChange={(next) =>
                  onSend({ type: "ConfigureRoom", payload: { stackingEnabled: next } })
                }
                label="Luật cộng dồn (+2 / +4)"
                hint="+2 đè +2, +4 đè +2/+4; +2 cùng hệ đè được +4"
              />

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
            </div>

            <div
              role="tabpanel"
              aria-labelledby={avatarTabId}
              hidden={activeTab !== "avatar"}
              className="tl-wr-panel"
            >
              <Tabs
                size="sm"
                className="tl-tabs-bar"
                aria-label="Nhóm nhân vật"
                onKeyDown={onAvatarTabKeyDown}
              >
                {AVATAR_TAB_ORDER.map((tId) => {
                  const meta = AVATAR_THEMES.find((item) => item.id === tId);
                  return (
                    <Tab
                      key={tId}
                      selected={avatarTab === tId}
                      onClick={() => setAvatarTab(tId)}
                    >
                      {meta?.nameVi ?? tId}
                    </Tab>
                  );
                })}
              </Tabs>

              <div className="tl-avatar-grid" role="group" aria-label="Chọn nhân vật đại diện">
                {visibleAvatars.map((avatar) => {
                  const isSelected = (mySeat?.avatarId ?? "dragon") === avatar.id;
                  return (
                    <button
                      key={avatar.id}
                      type="button"
                      className="tl-avatar-grid-item"
                      data-selected={isSelected ? "true" : "false"}
                      aria-pressed={isSelected}
                      onClick={() => onSelectAvatar(avatar.id)}
                    >
                      <Avatar
                        avatarId={avatar.id}
                        seatIndex={mySeat?.seatIndex ?? 0}
                        size="md"
                        label={avatar.nameVi}
                      />
                      <span className="tl-avatar-grid-name">{avatar.nameVi}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="tl-wr-footer text-ink">
          {isHost ? (
            <>
              <div className="tl-wr-actions">
                <Button
                  variant="ghost"
                  size="sm"
                  data-action="add-bot"
                  disabled={view.seats.length >= maxSeats}
                  onClick={() => onSend({ type: "AddBot" })}
                >
                  + Thêm Máy
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  data-action="remove-bot"
                  disabled={botCount === 0}
                  onClick={() => onSend({ type: "RemoveBot" })}
                >
                  − Bớt Máy
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  className="tl-wr-actions-start"
                  data-action="start-game"
                  loading={pendingStart}
                  disabled={!canStart || pendingStart}
                  onClick={() => {
                    if (pendingStart || !canStart) return;
                    setPendingStart(true);
                    onSend({ type: "StartGame" });
                  }}
                >
                  {pendingStart ? "Đang bắt đầu..." : "Bắt Đầu Ván Đấu"}
                </Button>
              </div>
              {activeSeatCount < minPlayers ? (
                <p className="tl-wr-hint" role="status">
                  Cần ít nhất {minPlayers} người đang kết nối hoặc Máy (bấm + Thêm Máy để chơi ngay).
                </p>
              ) : !guestsReady ? (
                <p className="tl-wr-hint" role="status">
                  Đang chờ tất cả người chơi khác bấm Sẵn sàng.
                </p>
              ) : null}
            </>
          ) : (
            <p className="tl-wr-hint" role="status">
              {mySeat?.ready
                ? "Bạn đã sẵn sàng — đang chờ Chủ phòng bắt đầu ván đấu."
                : "Hãy bấm Sẵn sàng để Chủ phòng có thể bắt đầu ván đấu."}
            </p>
          )}
        </div>
      </Sheet>
    </section>
  );
}
