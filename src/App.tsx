import { MotionConfig } from "framer-motion";
import { Card, ErrorBoundary } from "tabletop-ui/react";
import { GameTable } from "./components/GameTable";

function AppFallback() {
  return (
    <main className="game-shell">
      <section className="tl-fallback-stage">
        <Card className="p-6 text-center text-ink">
          <h1 className="font-bold">Đã có sự cố hiển thị</h1>
          <p className="pt-2">Vui lòng tải lại trang để tiếp tục ván đấu.</p>
        </Card>
      </section>
    </main>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary fallback={<AppFallback />}>
        <GameTable />
      </ErrorBoundary>
    </MotionConfig>
  );
}

export default App;
