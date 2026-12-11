import { useEffect, useId, useRef, useState } from "react";
import { ICON_COPY } from "tabletop-ui/assets";
import { buildInviteUrl } from "../net";

function legacyCopyText(text: string): boolean {
  if (typeof document === "undefined") return false;
  const previousFocus = document.activeElement as HTMLElement | null;
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.className = "tl-sr-copy-tmp";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

export interface InviteCopyRowProps {
  readonly roomId: string;
}

export function InviteCopyRow({ roomId }: InviteCopyRowProps) {
  const inviteUrl = buildInviteUrl(roomId);
  const urlId = useId();
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [statusText, setStatusText] = useState("");
  const timerRef = useRef<number | null>(null);
  const lastAnnouncementRef = useRef("");

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function announce(ok: boolean) {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    let nextMessage = ok ? "Đã sao chép" : "Sao chép thất bại";
    if (nextMessage === lastAnnouncementRef.current) {
      nextMessage += "\u00A0";
    }
    lastAnnouncementRef.current = nextMessage;
    setCopyState(ok ? "copied" : "failed");
    setStatusText("");
    window.requestAnimationFrame(() => {
      setStatusText(nextMessage);
    });
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopyState("idle");
      setStatusText("");
    }, 2000);
  }

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteUrl);
        announce(true);
        return;
      }
    } catch {
      // Fallback below for non-HTTPS contexts or restricted permissions.
    }
    announce(legacyCopyText(inviteUrl));
  }

  return (
    <div className="tl-invite-row">
      <span className="tl-invite-code num">{roomId}</span>
      <span id={urlId} className="tl-invite-url" title={inviteUrl}>
        {inviteUrl}
      </span>
      <span className="tl-copy-wrap">
        <button
          type="button"
          className="ui-btn ui-btn--ghost ui-sm tl-copy-btn"
          aria-label="Sao chép link mời phòng"
          data-copied={copyState === "copied" ? "true" : undefined}
          data-failed={copyState === "failed" ? "true" : undefined}
          onClick={() => void handleCopy()}
        >
          {copyState === "copied" ? (
            <span className="tl-icon-inline" aria-hidden="true">
              ✓
            </span>
          ) : (
            <span
              className="tl-icon-inline"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: ICON_COPY }}
            />
          )}
        </button>
        <span
          className="tl-copy-status"
          role="status"
          data-visible={statusText ? "true" : "false"}
          data-failed={copyState === "failed" ? "true" : "false"}
        >
          {statusText}
        </span>
      </span>
    </div>
  );
}
