import { useCallback, useRef, useState } from "react";
import { useBrowserAi } from "@/hooks/useBrowserAi";
import {
	buildMikaPrompt,
	ensureBye,
	MIKA_MAX_TURNS,
} from "@/lib/ai/mikaPrompt";
import type { BuddyMessage } from "@/lib/buddy/types";

export type BuddyStatus = "idle" | "thinking" | "ended" | "error";

/** Conversa curta: a Mika abre o assunto e se despede com "Bye!". */
export function useBuddyChat(level: string, onReply?: (text: string) => void) {
	const [messages, setMessages] = useState<BuddyMessage[]>([]);
	const [status, setStatus] = useState<BuddyStatus>("idle");
	const { phase, progress, ask } = useBrowserAi(buildMikaPrompt(level));
	const replyRef = useRef(onReply);
	replyRef.current = onReply;
	const busy = useRef(false);

	const run = useCallback(
		async (history: BuddyMessage[]) => {
			if (busy.current) return;
			busy.current = true;
			setStatus("thinking");
			try {
				const input: BuddyMessage[] =
					history.length === 0
						? [{ role: "user", content: "(start)" }]
						: history;
				const raw = await ask(input);
				const userTurns = history.filter(
					(message) => message.role === "user",
				).length;
				const done = userTurns >= MIKA_MAX_TURNS;
				const reply = done ? ensureBye(raw) : raw;
				setMessages([...history, { role: "assistant", content: reply }]);
				setStatus(done ? "ended" : "idle");
				replyRef.current?.(reply);
			} catch {
				setStatus("error");
			} finally {
				busy.current = false;
			}
		},
		[ask],
	);

	const start = useCallback(() => {
		setMessages([]);
		void run([]);
	}, [run]);

	const send = useCallback(
		(text: string) => {
			const content = text.trim();
			if (!content || status === "thinking" || status === "ended") return;
			const history = [...messages, { role: "user" as const, content }];
			setMessages(history);
			void run(history);
		},
		[messages, run, status],
	);

	return {
		messages,
		status,
		phase,
		progress,
		start,
		send,
	};
}
