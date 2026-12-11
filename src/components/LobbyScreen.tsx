import { useId, useState } from "react";
import type { ThemeId } from "tabletop-ui";
import { AVATARS, ICON_HELP, ICON_SOUND_OFF, ICON_SOUND_ON, getAvatarName } from "tabletop-ui/assets";
import {
  Avatar,
  Button,
  Chip,
  Field,
  IconButton,
  Sheet,
  SheetBody,
  SheetHead,
  Switch,
  Tab,
  Tabs,
  TextInput,
  Toast,
  useRovingTabs,
} from "tabletop-ui/react";
import { MAX_PLAYERS, MIN_PLAYERS, SUITS, SUIT_LABELS_VI, createPlayersForCount } from "../engine";
import { ROOM_CODE_MAX_LEN } from "../protocol";
import { SuitIcon } from "./CardIcons";
import {
  DEFAULT_PLAYER_NAME,
  MAX_PLAYER_NAME_LENGTH,
  QUICK_AVATAR_IDS,
} from "./profilePrefs";

type LobbyTab = "create" | "join" | "offline";
const LOBBY_TABS: readonly LobbyTab[] = ["create", "join", "offline"];
const OFFLINE_COUNTS = [2, 3, 4, 5, 6] as const;

export interface LobbyScreenProps {
  readonly playerCount: number;
  readonly playerName: string;
  readonly playerAvatarId: string;
  readonly themeId: ThemeId;
  readonly muted: boolean;
  readonly hapticsOn: boolean;
  readonly serverAvailable: boolean;
  readonly minOnlinePlayers: number;
  readonly initialRoomCode: string | null;
  readonly isConnecting: boolean;
  readonly roomError: string | null;
  readonly stackingEnabled: boolean;
  readonly onClearRoomError: () => void;
  readonly onChangePlayerCount: (count: number) => void;
  readonly onChangePlayerName: (name: string) => void;
  readonly onChangePlayerAvatar: (avatarId: string) => void;
  readonly onOpenAvatarPicker: () => void;
  readonly onToggleTheme: () => void;
  readonly onToggleMute: (nextMuted: boolean) => void;
  readonly onToggleHaptics: (nextEnabled: boolean) => void;
  readonly onToggleStacking: (nextEnabled: boolean) => void;
  readonly onOpenGallery: () => void;
  readonly onOpenRules: () => void;
  readonly onCreateRoom: (maxPlayers: number) => void;
  readonly onJoinRoom: (roomCode: string) => void;
  readonly onStartOffline: () => void;
}

export function LobbyScreen({
  playerCount,
  playerName,
  playerAvatarId,
  themeId,
  muted,
  hapticsOn,
  serverAvailable,
  minOnlinePlayers,
  initialRoomCode,
  isConnecting,
  roomError,
  stackingEnabled,
  onClearRoomError,
  onChangePlayerCount,
  onChangePlayerName,
  onChangePlayerAvatar,
  onOpenAvatarPicker,
  onToggleTheme,
  onToggleMute,
  onToggleHaptics,
  onToggleStacking,
  onOpenGallery,
  onOpenRules,
  onCreateRoom,
  onJoinRoom,
  onStartOffline,
}: LobbyScreenProps) {
  const [activeTab, setActiveTab] = useState<LobbyTab>(() =>
    initialRoomCode ? "join" : "create"
  );
  const [joinCode, setJoinCode] = useState<string>(() =>
    initialRoomCode ? initialRoomCode.trim().toUpperCase() : ""
  );
  const [localError, setLocalError] = useState<string | null>(null);
  const baseId = useId();

  function switchTab(next: LobbyTab) {
    setLocalError(null);
    onClearRoomError();
    setActiveTab(next);
  }

  const { onKeyDown } = useRovingTabs(LOBBY_TABS, activeTab, switchTab);

  const displayName = playerName.trim() || DEFAULT_PLAYER_NAME;
  const onlineCounts: number[] = [];
  for (let c = minOnlinePlayers; c <= MAX_PLAYERS; c += 1) {
    onlineCounts.push(c);
  }
  const effectiveOnlineCount = Math.max(minOnlinePlayers, Math.min(MAX_PLAYERS, playerCount));
  const effectiveOfflineCount = Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, playerCount));
  const offlineRoster = createPlayersForCount(effectiveOfflineCount, {
    name: displayName,
    avatarId: playerAvatarId,
  });

  const displayError = localError ?? roomError;
  const createTabId = `${baseId}-create`;
  const joinTabId = `${baseId}-join`;
  const offlineTabId = `${baseId}-offline`;

  function handleJoinSubmit() {
    if (!serverAvailable || isConnecting) return;
    const clean = joinCode.trim().toUpperCase();
    if (!clean) {
      setLocalError("Vui lòng nhập mã phòng để tham gia.");
      return;
    }
    setLocalError(null);
    onJoinRoom(clean);
  }

  return (
    <section className="tl-lobby-stage" aria-label="Sảnh chờ Tứ Linh Quy Nguyên">
      <div className="tl-lobby-topbar">
        <div className="flex items-center gap-1.5 tl-topbar-actions">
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
            onClick={() => onToggleMute(!muted)}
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
        </div>
      </div>

      <div className="tl-lobby-hero">
        <div className="tl-lobby-emblems" aria-hidden="true">
          {SUITS.map((suit) => (
            <span key={suit} className="tl-lobby-emblem" data-suit={suit} title={SUIT_LABELS_VI[suit]}>
              <SuitIcon suit={suit} className="w-5 h-5" />
            </span>
          ))}
        </div>
        <h1 className="font-title-poster tl-lobby-title uppercase">Tứ Linh Quy Nguyên</h1>
        <p className="tl-lobby-subtitle">Bài Tứ Linh 108 Lá · Gạch Bông Tiên Hiệp</p>
      </div>

      <Sheet size="md" className="tl-lobby-sheet">
        <SheetHead tone="dark">
          <h2>Sảnh Chờ &amp; Kết Nối</h2>
        </SheetHead>

        <SheetBody className="text-ink tl-lobby-body">
          <Tabs
            size="sm"
            className="tl-tabs-bar"
            aria-label="Chế độ chơi"
            onKeyDown={onKeyDown}
          >
            <Tab
              id={createTabId}
              selected={activeTab === "create"}
              onClick={() => switchTab("create")}
            >
              Tạo phòng
            </Tab>
            <Tab
              id={joinTabId}
              selected={activeTab === "join"}
              onClick={() => switchTab("join")}
            >
              Vào phòng
            </Tab>
            <Tab
              id={offlineTabId}
              selected={activeTab === "offline"}
              onClick={() => switchTab("offline")}
            >
              Chơi với Máy
            </Tab>
          </Tabs>

          {displayError ? (
            <Toast
              variant="danger"
              closeLabel="Đóng"
              onClose={() => {
                setLocalError(null);
                onClearRoomError();
              }}
            >
              {displayError}
            </Toast>
          ) : null}

          <div className="tl-profile-row">
            <button
              type="button"
              className="tl-profile-avatar-btn"
              aria-label="Đổi nhân vật đại diện"
              onClick={onOpenAvatarPicker}
            >
              <Avatar
                avatarId={playerAvatarId}
                seatIndex={0}
                size="md"
                label={displayName}
              />
            </button>

            <Field label="Tên người chơi" htmlFor="tl-player-name" className="flex-1 min-w-0">
              <TextInput
                id="tl-player-name"
                inputSize="sm"
                maxLength={MAX_PLAYER_NAME_LENGTH}
                placeholder={DEFAULT_PLAYER_NAME}
                value={playerName}
                onChange={(e) => {
                  setLocalError(null);
                  onChangePlayerName(e.target.value);
                }}
              />
            </Field>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold">Chọn nhân vật</span>
              <Button variant="link" size="sm" onClick={onOpenAvatarPicker}>
                Xem tất cả ({AVATARS.length})
              </Button>
            </div>
            <div className="tl-avatar-quick-row" role="group" aria-label="Chọn nhanh nhân vật">
              {QUICK_AVATAR_IDS.map((avatarId) => {
                const selected = playerAvatarId === avatarId;
                const label = getAvatarName(avatarId, 0, "vi");
                return (
                  <button
                    key={avatarId}
                    type="button"
                    className="tl-avatar-choice"
                    data-selected={selected ? "true" : "false"}
                    aria-pressed={selected}
                    aria-label={label}
                    onClick={() => onChangePlayerAvatar(avatarId)}
                  >
                    <span aria-hidden="true">
                      <Avatar avatarId={avatarId} seatIndex={0} size="sm" label={label} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tabpanel"
            aria-labelledby={createTabId}
            hidden={activeTab !== "create"}
            className="tl-wr-panel"
          >
            <div className="flex flex-col gap-2">
              <span className="font-semibold">Số người chơi ({minOnlinePlayers}–6)</span>
              <div className="grid grid-cols-5 gap-2" role="group" aria-label="Số ghế phòng">
                {onlineCounts.map((count) => (
                  <Chip
                    key={count}
                    size="sm"
                    selected={effectiveOnlineCount === count}
                    onClick={() => onChangePlayerCount(count)}
                  >
                    <span className="num">{count}</span>
                  </Chip>
                ))}
              </div>
            </div>

            {!serverAvailable ? (
              <p className="tl-wr-hint" role="status">
                Chưa kết nối máy chủ online — bạn vẫn có thể chọn tab Chơi với Máy.
              </p>
            ) : null}

            <Button
              variant="primary"
              wide
              data-action="create-room"
              loading={isConnecting}
              disabled={!serverAvailable}
              onClick={() => onCreateRoom(effectiveOnlineCount)}
            >
              {isConnecting ? "Đang tạo phòng..." : "Tạo Phòng Mới"}
            </Button>
          </div>

          <div
            role="tabpanel"
            aria-labelledby={joinTabId}
            hidden={activeTab !== "join"}
            className="tl-wr-panel"
          >
            <Field label="Mã phòng mời" htmlFor="tl-room-code-input">
              <TextInput
                id="tl-room-code-input"
                inputSize="md"
                maxLength={ROOM_CODE_MAX_LEN}
                placeholder="VD: ABY6GT"
                value={joinCode}
                onChange={(e) => {
                  setLocalError(null);
                  onClearRoomError();
                  setJoinCode(e.target.value.toUpperCase());
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleJoinSubmit();
                  }
                }}
              />
            </Field>

            {!serverAvailable ? (
              <p className="tl-wr-hint" role="status">
                Chưa kết nối máy chủ online — bạn vẫn có thể chọn tab Chơi với Máy.
              </p>
            ) : null}

            <Button
              variant="primary"
              wide
              data-action="join-room"
              loading={isConnecting}
              disabled={!serverAvailable}
              onClick={handleJoinSubmit}
            >
              {isConnecting ? "Đang tìm phòng..." : "Vào Phòng"}
            </Button>
          </div>

          <div
            role="tabpanel"
            aria-labelledby={offlineTabId}
            hidden={activeTab !== "offline"}
            className="tl-wr-panel"
          >
            <div className="flex flex-col gap-2">
              <span className="font-semibold">Số người chơi (2–6)</span>
              <div className="grid grid-cols-5 gap-2" role="group" aria-label="Chọn số người chơi">
                {OFFLINE_COUNTS.map((count) => (
                  <Chip
                    key={count}
                    size="sm"
                    selected={effectiveOfflineCount === count}
                    onClick={() => onChangePlayerCount(count)}
                  >
                    <span className="num">{count}</span>
                  </Chip>
                ))}
              </div>
            </div>

            <div className="tl-lobby-roster" aria-label="Danh sách người chơi trong bàn">
              {offlineRoster.map((seat, idx) => (
                <div key={seat.id} className="tl-lobby-seat-chip">
                  <Avatar
                    avatarId={seat.avatarId}
                    seatIndex={idx}
                    size="sm"
                    label={seat.name}
                  />
                  <span className="tl-lobby-seat-name">{seat.name}</span>
                </div>
              ))}
            </div>

            <Button variant="primary" wide data-action="start-offline" onClick={onStartOffline}>
              Bắt Đầu Ván Đấu (Offline)
            </Button>
          </div>

          {activeTab !== "join" ? (
            <Switch
              checked={stackingEnabled}
              onChange={onToggleStacking}
              label="Luật cộng dồn (+2 / +4)"
              hint="+2 đè +2, +4 đè +2/+4; +2 cùng hệ đè được +4"
            />
          ) : null}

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
        </SheetBody>
      </Sheet>
    </section>
  );
}
