import {
	lessonStep,
	readerStep,
	ruleStep,
	type TrackStep,
	tutorStep,
} from "@/lib/trackSteps";
import { articleStep, coachStep, storyStep } from "@/lib/trackStepsContent";

/** Inglês de quem desenvolve software: PR, code review, incidente e entrevista. */
export const devSteps: TrackStep[] = [
	articleStep("how-websites-load"),
	coachStep("explain-pr"),
	readerStep("b1-remote-work-life"),
	ruleStep("modal-verbs"),
	coachStep("code-review"),
	tutorStep("dev-meeting", "Simule a daily com o time", "meeting"),
	coachStep("team-meeting"),
	storyStep("friday-deploy"),
	coachStep("incident-call"),
	articleStep("blameless-postmortems"),
	readerStep("b2-remote-work-challenges"),
	lessonStep("debate-tech-module", "debate-tech"),
	readerStep("c1-should-every-child-learn-to-code"),
	coachStep("tech-interview"),
];
