import { useRef, useState } from 'react';

type ReachDay = {
    date: string;
    views: number;
    contacts: number;
};

const VIEW_W = 720;
const VIEW_H = 220;
const PLOT_LEFT = 34;
const PLOT_RIGHT = 648;
const PLOT_TOP = 24;
const PLOT_BOTTOM = 160;
const DATE_LABEL_Y = PLOT_BOTTOM + 30;

const SERIES = {
    views: { label: 'Profile views', varName: '--series-views' },
    contacts: { label: 'Contacted you', varName: '--series-contacts' },
} as const;

/**
 * Last-30-days trend for a coach's own profile views and contact reveals.
 * Two categorical hues (fixed order: views first, contacts second) validated
 * against this app's light/dark card surfaces via the dataviz palette
 * checker — see the coach dashboard changelog for the exact command.
 */
export function ProfileReachChart({ days }: { days: ReachDay[] }) {
    const [hoverIndex, setHoverIndex] = useState<number | null>(null);
    const svgRef = useRef<SVGSVGElement>(null);

    const totalViews = days.reduce((sum, d) => sum + d.views, 0);
    const totalContacts = days.reduce((sum, d) => sum + d.contacts, 0);

    if (days.length === 0 || (totalViews === 0 && totalContacts === 0)) {
        return (
            <p className="text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
                No profile visits recorded yet in the last 30 days.
            </p>
        );
    }

    const maxValue = niceMax(Math.max(...days.map((d) => Math.max(d.views, d.contacts))));
    const xScale = (i: number) => PLOT_LEFT + (i / Math.max(days.length - 1, 1)) * (PLOT_RIGHT - PLOT_LEFT);
    const yScale = (v: number) => PLOT_BOTTOM - (v / maxValue) * (PLOT_BOTTOM - PLOT_TOP);

    const viewsLine = linePath(days.map((d) => d.views), xScale, yScale);
    const viewsArea = areaPath(days.map((d) => d.views), xScale, yScale, PLOT_BOTTOM);
    const contactsLine = linePath(days.map((d) => d.contacts), xScale, yScale);

    const gridTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxValue * f));
    const tickCount = Math.min(5, days.length);
    const xTickIndices = Array.from(
        new Set(Array.from({ length: tickCount }, (_, k) => Math.round((k / Math.max(tickCount - 1, 1)) * (days.length - 1)))),
    );

    const lastIndex = days.length - 1;
    const hovered = hoverIndex !== null ? days[hoverIndex] : null;

    function handlePointerMove(event: React.PointerEvent<SVGRectElement>) {
        const svg = svgRef.current;
        if (!svg) {
            return;
        }

        const rect = svg.getBoundingClientRect();
        const scale = VIEW_W / rect.width;
        const xInView = (event.clientX - rect.left) * scale;
        const ratio = (xInView - PLOT_LEFT) / (PLOT_RIGHT - PLOT_LEFT);
        const index = Math.round(ratio * lastIndex);

        setHoverIndex(Math.min(lastIndex, Math.max(0, index)));
    }

    return (
        <div
            className="[--series-contacts:#eb6834] [--series-views:#2a78d6] dark:[--series-contacts:#d95926] dark:[--series-views:#3987e5]"
        >
            <div className="flex flex-wrap items-center gap-4">
                <LegendKey color={`var(${SERIES.views.varName})`} label={SERIES.views.label} />
                <LegendKey color={`var(${SERIES.contacts.varName})`} label={SERIES.contacts.label} />
            </div>

            <div className="relative mt-2">
                <svg ref={svgRef} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full" role="img" aria-label="Profile views and contacts over the last 30 days">
                    {gridTicks.map((tick) => (
                        <g key={tick}>
                            <line
                                x1={PLOT_LEFT}
                                x2={PLOT_RIGHT}
                                y1={yScale(tick)}
                                y2={yScale(tick)}
                                className={tick === 0 ? 'stroke-border' : 'stroke-border/60'}
                                strokeWidth={1}
                            />
                            <text x={PLOT_LEFT - 8} y={yScale(tick)} textAnchor="end" dominantBaseline="middle" className="fill-muted-foreground text-[10px]">
                                {tick}
                            </text>
                        </g>
                    ))}

                    {xTickIndices.map((i) => (
                        <text key={i} x={xScale(i)} y={DATE_LABEL_Y} textAnchor="middle" className="fill-muted-foreground text-[10px]">
                            {formatShortDate(days[i].date)}
                        </text>
                    ))}

                    <path d={viewsArea} fill={`var(${SERIES.views.varName})`} fillOpacity={0.1} stroke="none" />
                    <path d={viewsLine} fill="none" stroke={`var(${SERIES.views.varName})`} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    <path d={contactsLine} fill="none" stroke={`var(${SERIES.contacts.varName})`} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />

                    <EndMarker x={xScale(lastIndex)} y={yScale(days[lastIndex].views)} color={`var(${SERIES.views.varName})`} value={days[lastIndex].views} labelDy={-10} />
                    <EndMarker x={xScale(lastIndex)} y={yScale(days[lastIndex].contacts)} color={`var(${SERIES.contacts.varName})`} value={days[lastIndex].contacts} labelDy={14} />

                    {hoverIndex !== null && (
                        <g>
                            <line x1={xScale(hoverIndex)} x2={xScale(hoverIndex)} y1={PLOT_TOP} y2={PLOT_BOTTOM} className="stroke-muted-foreground/40" strokeWidth={1} />
                            <HoverDot x={xScale(hoverIndex)} y={yScale(days[hoverIndex].views)} color={`var(${SERIES.views.varName})`} />
                            <HoverDot x={xScale(hoverIndex)} y={yScale(days[hoverIndex].contacts)} color={`var(${SERIES.contacts.varName})`} />
                        </g>
                    )}

                    {/* Hover hit area sits last so it isn't occluded by the marks above it. */}
                    <rect
                        x={PLOT_LEFT}
                        y={0}
                        width={PLOT_RIGHT - PLOT_LEFT}
                        height={VIEW_H}
                        fill="transparent"
                        onPointerMove={handlePointerMove}
                        onPointerLeave={() => setHoverIndex(null)}
                    />
                </svg>

                {hovered && (
                    <div
                        className="border-border bg-popover text-popover-foreground pointer-events-none absolute top-1 -translate-x-1/2 rounded-md border px-2.5 py-1.5 text-xs shadow-md"
                        style={{ left: `${clamp((xScale(hoverIndex!) / VIEW_W) * 100, 8, 92)}%` }}
                    >
                        <p className="text-muted-foreground mb-1 font-medium">{formatShortDate(hovered.date)}</p>
                        <TooltipRow color={`var(${SERIES.views.varName})`} label={SERIES.views.label} value={hovered.views} />
                        <TooltipRow color={`var(${SERIES.contacts.varName})`} label={SERIES.contacts.label} value={hovered.contacts} />
                    </div>
                )}
            </div>

            <details className="mt-3">
                <summary className="text-muted-foreground hover:text-foreground cursor-pointer text-xs select-none">View as table</summary>
                <div className="border-border mt-2 max-h-48 overflow-auto rounded-md border">
                    <table className="w-full text-xs">
                        <thead className="bg-muted/50 text-muted-foreground sticky top-0">
                            <tr>
                                <th className="px-2 py-1 text-left font-medium">Date</th>
                                <th className="px-2 py-1 text-right font-medium">Views</th>
                                <th className="px-2 py-1 text-right font-medium">Contacts</th>
                            </tr>
                        </thead>
                        <tbody>
                            {days.map((d) => (
                                <tr key={d.date} className="border-border border-t">
                                    <td className="px-2 py-1">{formatShortDate(d.date)}</td>
                                    <td className="px-2 py-1 text-right tabular-nums">{d.views}</td>
                                    <td className="px-2 py-1 text-right tabular-nums">{d.contacts}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </details>
        </div>
    );
}

function LegendKey({ color, label }: { color: string; label: string }) {
    return (
        <span className="text-muted-foreground inline-flex items-center gap-1.5 text-xs">
            <svg width="14" height="8" aria-hidden="true">
                <line x1="0" y1="4" x2="14" y2="4" stroke={color} strokeWidth={2} strokeLinecap="round" />
            </svg>
            {label}
        </span>
    );
}

function EndMarker({ x, y, color, value, labelDy }: { x: number; y: number; color: string; value: number; labelDy: number }) {
    return (
        <g>
            <circle cx={x} cy={y} r={4} fill={color} className="stroke-background" strokeWidth={2} />
            <text x={x + 8} y={y + labelDy} className="fill-foreground text-[10px] font-medium">
                {value}
            </text>
        </g>
    );
}

function HoverDot({ x, y, color }: { x: number; y: number; color: string }) {
    return <circle cx={x} cy={y} r={4} fill={color} className="stroke-background" strokeWidth={2} />;
}

function TooltipRow({ color, label, value }: { color: string; label: string; value: number }) {
    return (
        <p className="flex items-center gap-1.5">
            <svg width="10" height="8" aria-hidden="true">
                <line x1="0" y1="4" x2="10" y2="4" stroke={color} strokeWidth={2} strokeLinecap="round" />
            </svg>
            <span className="font-semibold">{value}</span>
            <span className="text-muted-foreground">{label}</span>
        </p>
    );
}

function linePath(values: number[], xScale: (i: number) => number, yScale: (v: number) => number): string {
    return values.map((v, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(v)}`).join(' ');
}

function areaPath(values: number[], xScale: (i: number) => number, yScale: (v: number) => number, baselineY: number): string {
    const line = linePath(values, xScale, yScale);
    const lastIndex = values.length - 1;

    return `${line} L ${xScale(lastIndex)} ${baselineY} L ${xScale(0)} ${baselineY} Z`;
}

/** Rounds up to a clean axis maximum (1/2/5 x a power of ten). */
function niceMax(value: number): number {
    if (value <= 0) {
        return 4;
    }

    const magnitude = Math.pow(10, Math.floor(Math.log10(value)));
    const residual = value / magnitude;
    const niceResidual = residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 5 ? 5 : 10;

    return niceResidual * magnitude;
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function formatShortDate(value: string): string {
    return new Intl.DateTimeFormat(undefined, { timeZone: 'UTC', month: 'short', day: 'numeric' }).format(new Date(value));
}
