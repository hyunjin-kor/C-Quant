import { useEffect, useMemo, useRef } from "react";
import { catalystScenarios } from "../data/catalystScenarios";
import type { CatalystScenario } from "../types";
import { detectScenarios, type ScenarioDetection } from "./catalystTriggerDetector";
import { getBridge } from "./desktopBridge";
import { useLanguage } from "./language";
import { useLiveData } from "./liveData";
import {
  compareSnapshots,
  loadSnapshot,
  saveSnapshot,
  takeSnapshot,
  type SessionChanges
} from "./sessionSnapshot";
import { useToast } from "./toast";
import { useWorkspace } from "./workspace";

/** The scenarios compared with the current data, and what changed about them. */

export const SCENARIOS_BY_ID: ReadonlyMap<string, CatalystScenario> = new Map(
  catalystScenarios.map((scenario) => [scenario.id, scenario])
);

/** State at the end of the previous run, read before this run saves its own. */
const previousRun = loadSnapshot();

export function useDetections(): ScenarioDetection[] {
  const { payload, now } = useLiveData();
  return useMemo(
    () => (payload ? detectScenarios(catalystScenarios, payload, now) : []),
    [payload, now]
  );
}

export const lacksData = ({ components }: ScenarioDetection) =>
  components.some((component) => component.state === "no-data");

/**
 * The scenarios that are active now. Missing data say nothing about a condition, so a
 * scenario that lacks some also counts if it was active at the end of the last run.
 */
const activeIds = (detections: ScenarioDetection[]) =>
  detections
    .filter(
      (detection) =>
        detection.active ||
        (lacksData(detection) && previousRun?.activeScenarioIds.includes(detection.scenarioId))
    )
    .map((detection) => detection.scenarioId);

export function useChangesSinceLastRun(): SessionChanges | null {
  const { payload } = useLiveData();
  const detections = useDetections();
  return useMemo(
    () => payload && compareSnapshots(previousRun, takeSnapshot(payload, activeIds(detections))),
    [payload, detections]
  );
}

/** Saves the state for the next run and reports scenarios that become active in this one. */
export function useScenarioWatch(): void {
  const { payload } = useLiveData();
  const detections = useDetections();
  const { t, pick } = useLanguage();
  const { push } = useToast();
  const { navigate } = useWorkspace();
  const wasActive = useRef(new Map<string, boolean>());

  useEffect(() => {
    if (payload) saveSnapshot(takeSnapshot(payload, activeIds(detections)));
  }, [payload, detections]);

  useEffect(() => {
    const started = detections.filter((detection) => {
      if (lacksData(detection)) return false;
      const { scenarioId, active } = detection;
      const before = wasActive.current.get(scenarioId);
      wasActive.current.set(scenarioId, active);
      return active && before === false;
    });
    if (started.length === 0) return;

    const title = t("겹친 조건이 새로 확인됐습니다", "Conditions are now met together");
    const body = started
      .map(({ scenarioId }) => pick(SCENARIOS_BY_ID.get(scenarioId)!.name))
      .join(", ");
    push({
      tone: "info",
      title,
      description: body,
      action: {
        label: t("보기", "Open"),
        run: () => {
          const marketId = SCENARIOS_BY_ID.get(started[0].scenarioId)!.marketId;
          navigate({ surface: "drivers", ...(marketId === "shared" ? {} : { marketId }) });
        }
      }
    });
    if (!document.hasFocus()) {
      getBridge()
        ?.showNotification({ title, body })
        .catch(() => {});
    }
  }, [detections, t, pick, push, navigate]);
}
