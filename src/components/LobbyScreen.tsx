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
  TextInput,
} from "tabletop-ui/react";
import { SUITS, SUIT_LABELS_VI, createPlayersForCount } from "../engine";
import { SuitIcon } from "./CardIcons";
import {
  DEFAULT_PLAYER_NAME,
  MAX_PLAYER_NAME_LENGTH,
  QUICK_AVATAR_IDS,
} from "./profilePrefs";

const PLAYER_COUNTS = [2, 3, 4, 5, 6] as const;

export interface LobbyScreenProps {
  readonly playerCount: number;
  readonly playerName: string;
  readonly playerAvatarId: string;
  readonly themeId: ThemeId;
  readonly muted: boolean;
  readonly hapticsOn: boolean;
  readonly stackingEnabled: boolean;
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
  readonly onStartGame: () => void;
}

export function LobbyScreen({
  playerCount,
  playerName,
  playerAvatarId,
  themeId,
  muted,
  hapticsOn,
  stackingEnabled,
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
  onStartGame,
}: LobbyScreenProps) {
  const displayName = playerName.trim() || DEFAULT_PLAYER_NAME;
  const roster = createPlayersForCount(playerCount, {
    name: displayName,
    avatarId: playerAvatarId,
  });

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
          <h2>Sảnh Chờ &amp; Thiết Lập Bàn</h2>
        </SheetHead>

        <SheetBody className="text-ink tl-lobby-body">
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
                onChange={(e) => onChangePlayerName(e.target.value)}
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
                    <Avatar avatarId={avatarId} seatIndex={0} size="sm" label={label} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-semibold">Số người chơi (2–6)</span>
            <div className="grid grid-cols-5 gap-2" role="group" aria-label="Chọn số người chơi">
              {PLAYER_COUNTS.map((count) => (
                <Chip
                  key={count}
                  size="sm"
                  selected={playerCount === count}
                  onClick={() => onChangePlayerCount(count)}
                >
                  <span className="num">{count}</span>
                </Chip>
              ))}
            </div>
          </div>

          <div className="tl-lobby-roster" aria-label="Danh sách người chơi trong bàn">
            {roster.map((seat, idx) => (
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

          <Switch
            checked={stackingEnabled}
            onChange={onToggleStacking}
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

          <Button variant="primary" wide onClick={onStartGame}>
            Bắt Đầu Ván Đấu
          </Button>
        </SheetBody>
      </Sheet>
    </section>
  );
}
