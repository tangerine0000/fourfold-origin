import { Button, Toast } from "tabletop-ui/react";
import { AvatarPickerModal } from "./AvatarPickerModal";
import { CardGalleryModal } from "./CardGalleryModal";
import { RulesModal, SettingsModal, VictoryModal } from "./GameModals";
import { LobbyScreen } from "./LobbyScreen";
import { PlayTable } from "./PlayTable";
import { PlayerHand } from "./PlayerHand";
import { TopBar } from "./TopBar";
import { useGameController } from "./useGameController";
import { WaitingRoom } from "./WaitingRoom";
import { WildSuitPicker } from "./WildSuitPicker";

export function GameTable() {
  const c = useGameController();
  const { roomSession, tableModel, feedback } = c;
  const showConnBanner = Boolean(
    roomSession.roomId && roomSession.view !== null && roomSession.status !== "connected"
  );

  return (
    <main className="game-shell">
      <canvas ref={feedback.bindCanvasRef} className="tl-vfx-canvas" aria-hidden="true" />

      {feedback.toast ? (
        <div className="tl-toast-dock">
          <Toast
            variant={feedback.toast.variant}
            closeLabel="Đóng"
            onClose={feedback.dismissToast}
          >
            {feedback.toast.text}
          </Toast>
        </div>
      ) : null}

      {showConnBanner ? (
        <div className="tl-conn-banner" role="status" aria-live="polite">
          {roomSession.status === "connecting" ? (
            <span>Đang kết nối lại phòng...</span>
          ) : (
            <>
              <span>Mất kết nối máy chủ</span>
              <div className="tl-conn-actions">
                <Button variant="gold" size="sm" onClick={roomSession.retryReconnect}>
                  Kết nối lại
                </Button>
                <Button variant="ghost" size="sm" onClick={c.leaveOnlineRoom}>
                  Rời phòng
                </Button>
              </div>
            </>
          )}
        </div>
      ) : null}

      {c.isWaitingRoom && roomSession.roomId ? (
        <WaitingRoom
          roomId={roomSession.roomId}
          playerId={roomSession.playerId}
          view={roomSession.view}
          minPlayers={roomSession.minPlayers}
          error={roomSession.error}
          themeId={c.themeId}
          muted={c.muted}
          hapticsOn={c.hapticsOn}
          onSend={roomSession.send}
          onSelectAvatar={c.changePlayerAvatar}
          onToggleTheme={c.toggleTheme}
          onToggleMute={c.toggleMute}
          onToggleHaptics={c.toggleHaptics}
          onOpenRules={() => c.setRulesOpen(true)}
          onClearError={roomSession.clearError}
          onLeaveRoom={c.leaveOnlineRoom}
        />
      ) : tableModel ? (
        <>
          <TopBar
            playerCount={tableModel.seats.length}
            roomId={tableModel.roomId}
            turnSecondsLeft={tableModel.turnSecondsLeft}
            muted={c.muted}
            onToggleMute={() => c.toggleMute(!c.muted)}
            onOpenGallery={() => c.setGalleryOpen(true)}
            onOpenRules={() => c.setRulesOpen(true)}
            onOpenSettings={() => c.setSettingsOpen(true)}
          />

          <PlayTable
            opponents={tableModel.opponents}
            activePlayerId={tableModel.activePlayerId}
            skippedPlayerId={tableModel.skippedPlayerId}
            hitDeltas={feedback.hitDeltas}
            activeSuit={tableModel.activeSuit}
            direction={tableModel.direction}
            drawPileCount={tableModel.drawPileCount}
            pendingDrawCount={tableModel.pendingDrawCount}
            topDiscard={tableModel.topDiscard}
            canHumanDraw={c.canHumanDraw}
            needsHumanDraw={c.needsHumanDraw}
            bannerText={feedback.bannerText}
            dimTable={feedback.dimTable}
            onDrawCard={c.drawTopCard}
            registerSeatRef={feedback.registerSeatRef}
            drawPileRef={feedback.setDrawPileRef}
            discardRef={feedback.setDiscardRef}
            tableCenterRef={feedback.setTableCenterRef}
          />

          <PlayerHand
            humanPlayer={tableModel.localSeat}
            cards={tableModel.myHand}
            playableIds={tableModel.playableIds}
            selectedCardId={c.selectedCardId}
            highlightCardId={tableModel.pendingDrawnCardId}
            isHumanTurn={c.isHumanTurn}
            showDoKiepButton={tableModel.showDoKiepButton}
            needsDraw={c.needsHumanDraw}
            canPassTurn={c.canHumanPass}
            pendingDrawCount={tableModel.pendingDrawCount}
            catchableOpponent={c.catchableOpponent}
            humanCalledDoKiep={Boolean(tableModel.localSeat?.calledDoKiep)}
            humanDelta={feedback.hitDeltas[tableModel.localPlayerId]}
            registerSeatRef={feedback.registerSeatRef}
            onSelectCard={c.selectCard}
            onPlayCard={c.playSelectedCard}
            onDrawCard={c.drawTopCard}
            onCallDoKiep={c.callDoKiepNow}
            onPassTurn={c.passCurrentTurn}
            onCatchDoKiep={c.catchDoKiep}
          />

          <WildSuitPicker
            open={
              tableModel.phase === "awaiting_suit" &&
              tableModel.pendingWild?.playerId === tableModel.localPlayerId
            }
            isWild4={tableModel.pendingWild?.card.rank === "wild4"}
            pendingDrawCount={tableModel.pendingDrawCount}
            stackingEnabled={tableModel.stackingEnabled}
            onPickSuit={c.pickWildSuit}
          />

          <VictoryModal
            open={tableModel.phase === "finished"}
            winner={tableModel.winner}
            players={tableModel.seats}
            localPlayerId={tableModel.localPlayerId}
            turnNumber={tableModel.turnNumber}
            isOnline={tableModel.isOnline}
            isHost={tableModel.isHost}
            onNewGame={c.startRematchOrNewOffline}
            onReturnToLobby={c.returnToLobbyOrWaiting}
            onLeaveRoom={c.leaveOnlineRoom}
          />

          <SettingsModal
            open={c.settingsOpen}
            playerCount={tableModel.seats.length}
            roomId={tableModel.roomId}
            isOnline={tableModel.isOnline}
            isHost={tableModel.isHost}
            stackingEnabled={tableModel.stackingEnabled}
            themeId={c.themeId}
            muted={c.muted}
            hapticsOn={c.hapticsOn}
            onClose={() => c.setSettingsOpen(false)}
            onToggleTheme={c.toggleTheme}
            onToggleMute={c.toggleMute}
            onToggleHaptics={c.toggleHaptics}
            onRestart={c.startRematchOrNewOffline}
            onReturnToLobby={c.returnToLobbyOrWaiting}
            onLeaveRoom={c.leaveOnlineRoom}
          />
        </>
      ) : (
        <LobbyScreen
          playerCount={c.offlinePlayerCount}
          playerName={c.playerName}
          playerAvatarId={c.playerAvatarId}
          themeId={c.themeId}
          muted={c.muted}
          hapticsOn={c.hapticsOn}
          serverAvailable={roomSession.serverAvailable}
          minOnlinePlayers={roomSession.minPlayers}
          initialRoomCode={roomSession.initialRoomFromUrl}
          isConnecting={roomSession.isConnecting}
          roomError={roomSession.error}
          stackingEnabled={c.stackingEnabled}
          onClearRoomError={roomSession.clearError}
          onChangePlayerCount={c.setOfflinePlayerCount}
          onChangePlayerName={c.changePlayerName}
          onChangePlayerAvatar={c.changePlayerAvatar}
          onOpenAvatarPicker={() => c.setAvatarPickerOpen(true)}
          onToggleTheme={c.toggleTheme}
          onToggleMute={c.toggleMute}
          onToggleHaptics={c.toggleHaptics}
          onToggleStacking={c.toggleStacking}
          onOpenGallery={() => c.setGalleryOpen(true)}
          onOpenRules={() => c.setRulesOpen(true)}
          onCreateRoom={c.createOnlineRoom}
          onJoinRoom={c.joinOnlineRoom}
          onStartOffline={c.startOffline}
        />
      )}

      <AvatarPickerModal
        open={c.avatarPickerOpen}
        selectedAvatarId={c.playerAvatarId}
        onSelectAvatar={c.changePlayerAvatar}
        onClose={() => c.setAvatarPickerOpen(false)}
      />

      <RulesModal open={c.rulesOpen} onClose={() => c.setRulesOpen(false)} />

      <CardGalleryModal open={c.galleryOpen} onClose={() => c.setGalleryOpen(false)} />
    </main>
  );
}
