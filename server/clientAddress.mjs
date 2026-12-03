/**
 * IP do cliente. O proxy confiável acrescenta o IP que viu ao fim do
 * X-Forwarded-For; a ponta esquerda é escrita pelo cliente e não vale como
 * chave de limite.
 */
export function clientAddress(req, trustedProxyHops = 1) {
	const hops = String(req.headers["x-forwarded-for"] ?? "")
		.split(",")
		.map((part) => part.trim())
		.filter(Boolean);
	const trusted = hops[hops.length - trustedProxyHops];
	return trusted ?? req.socket.remoteAddress ?? "";
}
