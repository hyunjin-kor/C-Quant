import { useCallback, useState } from "react";
import { useWorkspace } from "../lib/workspace";
import { AlertsDrawer } from "./AlertsDrawer";
import { AppCommands } from "./AppCommands";
import { FirstRun } from "./FirstRun";
import { SavedViewsDrawer } from "./SavedViewsDrawer";
import { SettingsDrawer } from "./SettingsDrawer";
import { SurfaceSearch } from "./SurfaceSearch";
import { UpdateNotice, useUpdater } from "./UpdateNotice";

/** Everything that lies above the screens. */
export function Overlays() {
  const { panel, setPanel } = useWorkspace();
  const [searching, setSearching] = useState(false);
  const updater = useUpdater();
  const closePanel = () => setPanel(null);
  return (
    <>
      <AppCommands updater={updater} onFind={useCallback(() => setSearching(true), [])} />
      {searching ? <SurfaceSearch onClose={() => setSearching(false)} /> : null}
      <UpdateNotice updater={updater} />
      {panel === "saved-views" ? <SavedViewsDrawer onClose={closePanel} /> : null}
      {panel === "alerts" ? <AlertsDrawer onClose={closePanel} /> : null}
      {panel === "settings" ? <SettingsDrawer updater={updater} onClose={closePanel} /> : null}
      <FirstRun />
    </>
  );
}
