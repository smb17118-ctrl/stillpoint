import { disclosure, evidence } from "./evidence.ts";
import { shell } from "./shell.ts";
import { stage } from "./stage.ts";
import { el } from "./ui.ts";

el("app").innerHTML = shell(
  evidence() + disclosure(),
  "Try on-device AI designed to steady mouse movement for people with hand tremor.",
  "",
);
stage();
