import type { ComponentType } from "react";
import { MurmurHow } from "./MurmurHow";
import { NotaHow } from "./NotaHow";
import { TallyHow } from "./TallyHow";

/** Every project explains itself with its own graphic. Keyed by project id. */
export const howItWorks: Record<string, ComponentType | undefined> = {
  nota: NotaHow,
  tally: TallyHow,
  murmur: MurmurHow,
};
