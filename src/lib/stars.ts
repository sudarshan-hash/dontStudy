/** One star for each finished game. Stars are never taken away. */
import type { LabSlug } from "#/content/types";
import { createFlagStore } from "./flagStore";

const store = createFlagStore("dontstudy.stars.v1");

export const useStars = store.useFlags;
export const giveStar = (slug: LabSlug) => store.set(slug, true);
