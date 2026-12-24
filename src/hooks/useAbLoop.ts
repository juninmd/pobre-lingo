import { useCallback, useState } from "react";
import {
	type AbLoopState,
	EMPTY_AB_LOOP,
	loopJumpTarget,
	markLoopEnd,
	markLoopStart,
} from "@/lib/abLoop";

type MediaTimeRef = { current: HTMLMediaElement | null };

/** Estado do loop A–B ligado ao elemento de mídia atual. */
export function useAbLoop(mediaRef: MediaTimeRef) {
	const [loop, setLoop] = useState<AbLoopState>(EMPTY_AB_LOOP);

	const markAt = useCallback(
		(update: (state: AbLoopState, time: number) => AbLoopState) => {
			const media = mediaRef.current;
			if (media) setLoop((state) => update(state, media.currentTime));
		},
		[mediaRef],
	);

	const markStart = useCallback(() => markAt(markLoopStart), [markAt]);
	const markEnd = useCallback(() => markAt(markLoopEnd), [markAt]);
	const clear = useCallback(() => setLoop(EMPTY_AB_LOOP), []);

	/** Volta para A quando a reprodução passa de B. */
	const applyLoop = useCallback(
		(media: HTMLMediaElement) => {
			const target = loopJumpTarget(loop, media.currentTime);
			if (target !== null && !media.paused) media.currentTime = target;
		},
		[loop],
	);

	return { loop, markStart, markEnd, clear, applyLoop };
}
