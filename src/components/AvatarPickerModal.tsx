import { useState } from "react";
import { AVATARS, AVATAR_THEMES, type AvatarThemeId } from "tabletop-ui/assets";
import {
  Avatar,
  Button,
  Modal,
  Sheet,
  SheetBody,
  SheetHead,
  Tab,
  Tabs,
  useRovingTabs,
} from "tabletop-ui/react";

const TAB_ORDER: readonly AvatarThemeId[] = ["animals", "saigon", "vehicles"];

export interface AvatarPickerModalProps {
  readonly open: boolean;
  readonly selectedAvatarId: string;
  readonly onSelectAvatar: (avatarId: string) => void;
  readonly onClose: () => void;
}

export function AvatarPickerModal({
  open,
  selectedAvatarId,
  onSelectAvatar,
  onClose,
}: AvatarPickerModalProps) {
  const [activeTab, setActiveTab] = useState<AvatarThemeId>("animals");
  const { onKeyDown } = useRovingTabs(TAB_ORDER, activeTab, setActiveTab);

  const visibleAvatars = AVATARS.filter((av) => av.themeId === activeTab);

  return (
    <Modal open={open} onClose={onClose} label="Chọn nhân vật đại diện">
      <Sheet size="md">
        <SheetHead tone="dark">
          <h2>Chọn Nhân Vật</h2>
        </SheetHead>

        <SheetBody className="text-ink">
          <Tabs size="sm" onKeyDown={onKeyDown} aria-label="Nhóm nhân vật">
            {TAB_ORDER.map((themeId) => {
              const meta = AVATAR_THEMES.find((item) => item.id === themeId);
              return (
                <Tab
                  key={themeId}
                  selected={activeTab === themeId}
                  onClick={() => setActiveTab(themeId)}
                >
                  {meta?.nameVi ?? themeId}
                </Tab>
              );
            })}
          </Tabs>

          <div className="tl-avatar-grid" role="group" aria-label="Danh sách nhân vật">
            {visibleAvatars.map((avatar) => {
              const selected = avatar.id === selectedAvatarId;
              return (
                <button
                  key={avatar.id}
                  type="button"
                  className="tl-avatar-grid-item"
                  data-selected={selected ? "true" : "false"}
                  aria-pressed={selected}
                  onClick={() => {
                    onSelectAvatar(avatar.id);
                    onClose();
                  }}
                >
                  <Avatar
                    avatarId={avatar.id}
                    seatIndex={0}
                    size="md"
                    label={avatar.nameVi}
                  />
                  <span className="tl-avatar-grid-name">{avatar.nameVi}</span>
                </button>
              );
            })}
          </div>

          <Button variant="primary" size="sm" wide onClick={onClose}>
            Đóng
          </Button>
        </SheetBody>
      </Sheet>
    </Modal>
  );
}
