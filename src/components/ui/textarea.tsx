import * as React from "react";

import { cn } from "@/lib/utils";

/** Área de texto com a aparência do campo do Sonido (`sn-field__control`). */
const Textarea = React.forwardRef<
	HTMLTextAreaElement,
	React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => (
	<textarea
		ref={ref}
		className={cn(
			"sn-field__control block min-h-20 disabled:cursor-not-allowed disabled:opacity-50",
			className,
		)}
		{...props}
	/>
));
Textarea.displayName = "Textarea";

export { Textarea };
