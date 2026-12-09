import type { ReactNode } from "react";

function Icon({ children, className = "size-4" }: { children: ReactNode; className?: string }) {
	return (
		<svg
			aria-hidden="true"
			className={`shrink-0 ${className}`}
			fill="none"
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth="2"
			viewBox="0 0 24 24"
		>
			{children}
		</svg>
	);
}

interface IconProps {
	className?: string;
}

export function SearchIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<circle cx="11" cy="11" r="7" />
			<path d="m20 20-3.5-3.5" />
		</Icon>
	);
}

export function FilterIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path d="M3 5h18l-7 8.5V19l-4 2v-7.5z" />
		</Icon>
	);
}

export function CloseIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path d="M6 6l12 12M18 6 6 18" />
		</Icon>
	);
}

export function ChevronIcon({ className = "size-3.5", up }: IconProps & { up: boolean }) {
	return (
		<Icon className={className}>
			<path d={up ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"} />
		</Icon>
	);
}
