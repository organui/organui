import { createElement, type ComponentType } from "react"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import Dashboard01 from "@workspace/registry/blocks/dashboard-01/page"
import Dashboard02 from "@workspace/registry/blocks/dashboard-02/page"
import Explorer01 from "@workspace/registry/blocks/explorer-01/page"
import Explorer02 from "@workspace/registry/blocks/explorer-02/page"
import Explorer03 from "@workspace/registry/blocks/explorer-03/page"
import HeartClinic from "@workspace/registry/blocks/heart-clinic/page"
import WardBoard from "@workspace/registry/blocks/ward-board/page"
import AnatomyLesson from "@workspace/registry/blocks/anatomy-lesson/page"
import SymptomCheckIn from "@workspace/registry/blocks/symptom-check-in/page"
import LungStudy from "@workspace/registry/blocks/lung-study/page"
import OperatingRooms from "@workspace/registry/blocks/operating-rooms/page"
import AnatomyQuiz from "@workspace/registry/blocks/anatomy-quiz/page"
import { TakeApart } from "@workspace/registry/blocks/take-apart/components/take-apart"
import MedicinesToday from "@workspace/registry/blocks/medicines-today/page"

// The page each block or template installs, rendered alone at /view/<name> for
// the previews on /blocks and /templates. A block missing here has no preview, which the browser
// suite catches.
export const blockPages: Record<string, ComponentType> = {
  "explorer-01": Explorer01,
  "explorer-02": Explorer02,
  "explorer-03": Explorer03,
  "dashboard-01": Dashboard01,
  "dashboard-02": Dashboard02,
  "heart-clinic": HeartClinic,
  "ward-board": WardBoard,
  "anatomy-lesson": AnatomyLesson,
  "symptom-check-in": SymptomCheckIn,
  "lung-study": LungStudy,
  "operating-rooms": OperatingRooms,
  "anatomy-quiz": AnatomyQuiz,
  "medicines-today": MedicinesToday,
  // Shows the body model of the same commit, not the one that is live.
  "take-apart": () => createElement(TakeApart, { src: "/models/body.glb" }),
}

// Source as shipped: the staged registry JSON the site serves under /r.
export async function blockFiles(name: string) {
  const item = JSON.parse(
    await readFile(join(process.cwd(), "public/r", `${name}.json`), "utf8")
  ) as { files: { path: string; content: string }[] }
  return new Map(item.files.map(({ path, content }) => [path, content]))
}
