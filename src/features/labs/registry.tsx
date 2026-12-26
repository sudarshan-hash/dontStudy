import { type ComponentType, type LazyExoticComponent, lazy } from "react";
import type { LabSlug } from "#/content/types";

/** Each lab loads only when it is shown. Render inside <Suspense>, directly on the page and not inside a card. */
export const labs: Record<LabSlug, LazyExoticComponent<ComponentType>> = {
	"pack-context": lazy(() => import("#/features/games/PackContextGame")),
	"rag-machine": lazy(() => import("#/features/games/RagMachineGame")),
	"be-the-model": lazy(() => import("#/features/games/BeTheModelGame")),
	"mix-search": lazy(() => import("#/features/games/MixSearchGame")),
	"spot-attack": lazy(() => import("#/features/games/SpotAttackGame")),
	"pick-fix": lazy(() => import("#/features/games/PickFixGame")),
	judge: lazy(() => import("#/features/games/JudgeGame")),
	"draw-graph": lazy(() => import("#/features/games/DrawGraphGame")),
	"interview-deck": lazy(() => import("#/features/games/InterviewGame")),
	tokens: lazy(() => import("./TokensLab")),
	temperature: lazy(() => import("./TemperatureLab")),
	"context-window": lazy(() => import("./ContextWindowLab")),
	chunking: lazy(() => import("./ChunkingLab")),
	retrieval: lazy(() => import("./RetrievalLab")),
	"agent-loop": lazy(() => import("./AgentLoopLab")),
};
