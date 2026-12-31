import type { z } from "zod";
import type { localizedProfileView } from "../validations/profileSchemas";

export type LocalizedProfileViewModel = z.infer<typeof localizedProfileView>;
