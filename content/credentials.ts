/**
 * Licenses in the credentials section. Copy a block to add one.
 * Never put a license number, date or status here that isn't real.
 */
export type Credential = {
  id: string;
  name: string;
  line: string;
  /** Left out when the name already says it. */
  covers?: string;
  helps: string;
  /** Like "Active since 2025". Left out, nothing shows. */
  status?: string;
};

export const credentials: Credential[] = [
  {
    id: "life-insurance",
    name: "Full life insurance license",
    line: "All four areas",
    covers: "Includes accident and sickness and segregated funds.",
    helps: "Accident and sickness insurance sits right next to health care.",
  },
  {
    id: "mutual-funds",
    name: "Mutual funds license",
    line: "Through the IFC",
    helps: "It sits close to Tally, my personal finance app.",
  },
];

export const credentialsCopy = {
  title: "Credentials",
  intro: "Two licenses, from my business side in finance and insurance.",
  status: "Status",
};
