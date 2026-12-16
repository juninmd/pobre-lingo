import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Campo de texto solto com a aparência do campo do Sonido (`sn-field__control`).
 * Para campo com rótulo, ajuda e erro juntos, use o `TextField` do Sonido.
 */
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
	({ className, ...props }, ref) => (
		<input
			ref={ref}
			className={cn(
				"sn-field__control block disabled:cursor-not-allowed disabled:opacity-50",
				className,
			)}
			{...props}
		/>
	),
);
Input.displayName = "Input";

export { Input };
