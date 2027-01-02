import type { APIRoute } from "astro";
import sharp from "sharp";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
	<defs>
		<radialGradient id="g1" cx="20%" cy="50%" r="60%">
			<stop offset="0%" stop-color="#f0668e" stop-opacity="0.14"/>
			<stop offset="100%" stop-color="#f0668e" stop-opacity="0"/>
		</radialGradient>
	</defs>
	<rect width="1200" height="630" fill="#101119"/>
	<rect width="1200" height="630" fill="url(#g1)"/>
	<text x="600" y="300" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="160" font-weight="800" letter-spacing="-4">
		<tspan fill="#ededf3">Fogdex</tspan>
	</text>
	<text x="600" y="380" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="32" font-weight="500" fill="#9fa0b3">
		Dead by Daylight Reference
	</text>
	<text x="600" y="430" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="22" font-weight="400" fill="#9fa0b3">
		Killers · Survivors · Perks
	</text>
</svg>`;

export const GET: APIRoute = async () => {
	const png = await sharp(Buffer.from(svg)).png().toBuffer();
	return new Response(new Uint8Array(png), {
		headers: {
			"Cache-Control": "public, max-age=31536000, immutable",
			"Content-Type": "image/png",
		},
	});
};
