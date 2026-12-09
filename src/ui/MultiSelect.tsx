import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronIcon } from "./icons.tsx";
import { searchItems } from "./match.ts";

/** Lists longer than this get a search box. */
const SEARCH_MIN_OPTIONS = 8;

interface MultiSelectProps<T extends string> {
	/** Picture shown before an option's label; options without one keep the labels aligned. */
	icon?: (option: T) => ReactNode;
	label: string;
	labelFn?: (option: T) => string;
	onChange: (selected: T[]) => void;
	options: readonly T[];
	selected: T[];
}

export function MultiSelect<T extends string>({
	icon,
	label,
	labelFn = (option) => option,
	options,
	selected,
	onChange,
}: MultiSelectProps<T>) {
	const [open, setOpen] = useState(false);
	const [search, setSearch] = useState("");
	const ref = useRef<HTMLDivElement>(null);
	const searchRef = useRef<HTMLInputElement>(null);
	const panelId = useId();
	const searchable = options.length > SEARCH_MIN_OPTIONS;

	const close = useCallback(() => {
		setOpen(false);
		setSearch("");
	}, []);

	useEffect(() => {
		if (!open) return;
		function handleClickOutside(e: MouseEvent) {
			if (ref.current && !ref.current.contains(e.target as Node)) {
				close();
			}
		}
		function handleKeyDown(e: KeyboardEvent) {
			if (e.key === "Escape") {
				close();
			}
		}
		document.addEventListener("mousedown", handleClickOutside);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [close, open]);

	useEffect(() => {
		if (open && searchable) {
			searchRef.current?.focus();
		}
	}, [open, searchable]);

	const filtered = searchItems(options, search, { keys: [labelFn] });

	const toggle = (option: T) => {
		if (selected.includes(option)) {
			onChange(selected.filter((s) => s !== option));
		} else {
			onChange([...selected, option]);
		}
	};

	return (
		<div className="relative" ref={ref}>
			<button
				aria-controls={panelId}
				aria-expanded={open}
				aria-haspopup="true"
				aria-label={`${label} filter`}
				className={`flex w-full items-center gap-1.5 rounded border bg-surface px-3 py-1.5 text-sm transition-colors hover:border-accent/50 hover:text-text md:w-auto ${
					selected.length > 0 ? "border-accent/60 text-text" : "border-border text-text-muted"
				}`}
				onClick={() => (open ? close() : setOpen(true))}
				type="button"
			>
				{label}
				{selected.length > 0 && (
					<span className="rounded-full bg-accent px-1.5 text-xs text-white">{selected.length}</span>
				)}
				<ChevronIcon className="ml-auto size-3.5" up={open} />
			</button>
			{open && (
				<div
					className="absolute top-full left-0 z-20 mt-1 w-full min-w-56 rounded border border-border bg-surface shadow-lg shadow-black/40 md:w-max md:max-w-80"
					id={panelId}
				>
					{searchable && (
						<div className="p-1.5 border-b border-border">
							<input
								aria-label={`Search ${label} options`}
								className="w-full rounded border border-border bg-surface-light px-2 py-1 text-sm text-text placeholder:text-text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40 transition-colors"
								onChange={(e) => setSearch(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter" && search && filtered.length > 0) {
										toggle(filtered[0]);
										setSearch("");
									}
								}}
								placeholder="Search..."
								ref={searchRef}
								type="text"
								value={search}
							/>
						</div>
					)}
					<div aria-label={`${label} options`} className="max-h-72 overflow-y-auto p-1" role="group">
						{filtered.length === 0 ? (
							<div className="px-2 py-1.5 text-sm text-text-muted">No matches</div>
						) : (
							filtered.map((option, i) => (
								<label
									className={`flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-surface-light transition-colors ${
										search && i === 0 ? "bg-surface-light/60" : ""
									}`}
									key={option}
								>
									<input
										checked={selected.includes(option)}
										className="accent-accent"
										onChange={() => toggle(option)}
										type="checkbox"
									/>
									{icon && <span className="flex size-5 shrink-0 items-center justify-center">{icon(option)}</span>}
									<span className={selected.includes(option) ? "text-text" : "text-text-muted"}>{labelFn(option)}</span>
								</label>
							))
						)}
					</div>
					{(selected.length > 0 || (searchable && search)) && (
						<div className="flex items-center justify-between gap-3 border-t border-border px-3 py-1.5 text-xs text-text-muted">
							<span>{search ? "Enter selects the top match" : `${selected.length} selected`}</span>
							{selected.length > 0 && (
								<button className="text-accent-text hover:text-accent-light" onClick={() => onChange([])} type="button">
									Clear
								</button>
							)}
						</div>
					)}
				</div>
			)}
		</div>
	);
}
