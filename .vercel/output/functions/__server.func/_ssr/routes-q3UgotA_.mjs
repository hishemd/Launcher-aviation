import { i as __toESM } from "../_runtime.mjs";
import { b as require_jsx_runtime, q as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { a as MessageSquare, i as Phone, n as Search, o as MapPinned, r as Plane, s as LayoutGrid } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-q3UgotA_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var fetchMetar = createServerFn({ method: "GET" }).validator((input) => {
	const icao = (input && typeof input === "object" && "icao" in input ? String(input.icao) : "").trim().toUpperCase();
	if (!/^[A-Z0-9]{3,4}$/.test(icao)) throw new Error("Use a 3–4 character ICAO code");
	return { icao };
}).handler(createSsrRpc("b0a78510b085fbae5e002fe0e193ff50604b5db77293053263d38c8b1bef5855"));
var PRESETS = [
	"EGLL",
	"OMDB",
	"OEJN",
	"OERK",
	"HECA",
	"OTHH",
	"KJFK",
	"LFPG"
];
var BUILTINS = [
	{
		id: "windy",
		name: "Windy",
		href: "https://www.windy.com"
	},
	{
		id: "fr24",
		name: "Radar",
		href: "https://www.flightradar24.com"
	},
	{
		id: "sky",
		name: "Charts",
		href: "https://skyvector.com"
	},
	{
		id: "maps",
		name: "Maps",
		href: "https://maps.google.com"
	},
	{
		id: "yt",
		name: "Video",
		href: "https://www.youtube.com"
	},
	{
		id: "wa",
		name: "Chat",
		href: "https://web.whatsapp.com"
	},
	{
		id: "mail",
		name: "Mail",
		href: "https://mail.google.com"
	},
	{
		id: "wiki",
		name: "Wiki",
		href: "https://www.wikipedia.org"
	}
];
var KEY = "flightdeck-v1";
var DEFAULT_PREFS = {
	icao: "EGLL",
	fuel: 72,
	customs: [],
	recents: ["EGLL"]
};
function loadPrefs() {
	if (typeof window === "undefined") return DEFAULT_PREFS;
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return DEFAULT_PREFS;
		const parsed = JSON.parse(raw);
		const icao = typeof parsed.icao === "string" ? parsed.icao.toUpperCase() : DEFAULT_PREFS.icao;
		return {
			icao,
			fuel: typeof parsed.fuel === "number" ? Math.min(100, Math.max(0, Math.round(parsed.fuel))) : DEFAULT_PREFS.fuel,
			customs: Array.isArray(parsed.customs) ? parsed.customs.filter((s) => !!s && typeof s.id === "string" && typeof s.href === "string" && typeof s.name === "string").slice(0, 24) : [],
			recents: Array.isArray(parsed.recents) ? parsed.recents.filter((s) => typeof s === "string").slice(0, 8) : [icao]
		};
	} catch {
		return DEFAULT_PREFS;
	}
}
function savePrefs(prefs) {
	localStorage.setItem(KEY, JSON.stringify(prefs));
}
function safeHttpUrl(raw) {
	try {
		const url = new URL(raw.trim());
		if (url.protocol !== "https:" && url.protocol !== "http:") return null;
		return url.toString();
	} catch {
		return null;
	}
}
function codeOf(name) {
	return (name.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 2) || "AP").padEnd(2, "X");
}
var PX = 5.4;
function clamp$1(n, lo, hi) {
	return Math.max(lo, Math.min(hi, n));
}
function fmtHdg(h) {
	const n = (Math.round(h) % 360 + 360) % 360;
	return n === 0 ? "360" : String(n).padStart(3, "0");
}
function cardinal(deg) {
	if (deg === 0 || deg === 360) return "N";
	if (deg === 90) return "E";
	if (deg === 180) return "S";
	if (deg === 270) return "W";
	return String(deg).padStart(3, "0");
}
function bankTicks() {
	return [
		-60,
		-45,
		-30,
		-20,
		-10,
		0,
		10,
		20,
		30,
		45,
		60
	].map((a) => {
		const rad = a * Math.PI / 180;
		const r0 = a % 30 === 0 ? 30 : 34;
		const r1 = 40;
		const x0 = 100 + Math.sin(rad) * r0;
		const y0 = 70 - Math.cos(rad) * r0;
		const x1 = 100 + Math.sin(rad) * r1;
		const y1 = 70 - Math.cos(rad) * r1;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
			x1: x0,
			y1: y0,
			x2: x1,
			y2: y1,
			stroke: "currentColor",
			strokeWidth: a === 0 ? 2 : 1.4
		}, a);
	});
}
function Pfd({ pitch, roll, heading, speedKt, altFt, vsFpm, sim, onSlew, onCage }) {
	const drag = (0, import_react.useRef)(null);
	const ladder = [
		-25,
		-20,
		-15,
		-10,
		-5,
		5,
		10,
		15,
		20,
		25
	];
	const hdg = heading ?? 0;
	const hdgMarks = [];
	const center = hdg;
	for (let d = Math.floor(center - 48); d <= Math.ceil(center + 48); d += 1) {
		const norm = (d % 360 + 360) % 360;
		if (norm % 5 !== 0) continue;
		hdgMarks.push({
			deg: norm,
			x: (d - center) * 3.3
		});
	}
	const speedMarks = tapeMarks(speedKt ?? 0, 10, 2.8, 0, 400);
	const altMarks = tapeMarks(altFt ?? 0, 100, .32, -2e3, 6e4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "fd-pfd",
		"aria-label": `Attitude ${Math.round(pitch)} degrees pitch, ${Math.round(roll)} degrees bank`,
		onPointerDown: (e) => {
			if (e.target.closest("button")) return;
			drag.current = {
				x: e.clientX,
				y: e.clientY,
				pitch,
				roll
			};
			try {
				e.currentTarget.setPointerCapture(e.pointerId);
			} catch {}
		},
		onPointerMove: (e) => {
			const d = drag.current;
			if (!d) return;
			onSlew(clamp$1(d.pitch + (e.clientY - d.y) * .12, -25, 25), clamp$1(d.roll + (e.clientX - d.x) * .22, -55, 55));
		},
		onPointerUp: () => {
			drag.current = null;
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fd-att",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fd-ball-rot",
					style: { transform: `rotate(${-roll}deg)` },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "fd-ball-shift",
						style: { transform: `translateY(${pitch * PX}px)` },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "fd-sky" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "fd-ground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "fd-horizon" }),
							ladder.map((deg) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "fd-ladder",
								style: { transform: `translate(-50%, calc(-50% - ${deg * PX}px))` },
								children: [
									deg % 10 === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: Math.abs(deg) }) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", { className: `${deg % 10 === 0 ? "long" : "short"}${deg < 0 ? " neg" : ""}` }),
									deg % 10 === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: Math.abs(deg) }) : null
								]
							}, deg))
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					className: "fd-bank",
					viewBox: "0 0 200 78",
					"aria-hidden": "true",
					children: bankTicks()
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fd-pointer-spin",
					style: { transform: `rotate(${-roll}deg)` },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "fd-pointer" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					className: "fd-wings",
					viewBox: "0 0 160 20",
					"aria-hidden": "true",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M8 10 H62 L70 6 V14 L62 10",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "3"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
							x: "76",
							y: "7",
							width: "8",
							height: "6",
							fill: "currentColor"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M98 10 H152 L144 6 V14 L152 10",
							fill: "none",
							stroke: "currentColor",
							strokeWidth: "3"
						})
					]
				}),
				Math.abs(roll) >= 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fd-bank-read fd-num",
					children: Math.abs(Math.round(roll))
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `fd-tape left${speedKt == null ? " ghost" : ""}`,
					"aria-hidden": "true",
					children: speedMarks.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "fd-tick",
						style: { transform: `translateY(calc(-50% + ${m.y}px))` },
						children: [m.v % 20 === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.v }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("s", {})]
					}, m.v))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `fd-bug left fd-num${speedKt == null ? " flagged" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fd-micro fd-dim",
							children: "GS"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: speedKt == null ? "---" : String(Math.round(speedKt)).padStart(3, "0") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fd-micro fd-amber",
							children: "KT"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `fd-tape right${altFt == null ? " ghost" : ""}`,
					"aria-hidden": "true",
					children: altMarks.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "fd-tick",
						style: { transform: `translateY(calc(-50% + ${m.y}px))` },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("s", {}), m.v % 200 === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: m.v }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})]
					}, m.v))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `fd-bug right fd-num${altFt == null ? " flagged" : ""}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fd-micro fd-dim",
							children: "ALT"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: altFt == null ? "-----" : String(Math.round(altFt)).padStart(5, "0") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fd-micro fd-amber",
							children: vsFpm == null ? "FT" : `${vsFpm >= 0 ? "+" : ""}${Math.round(vsFpm / 50) * 50}`
						})
					]
				}),
				sim ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fd-caption fd-micro",
					children: "Drag to slew"
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "fd-cage",
					onClick: onCage,
					children: "CAGE"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fd-hdg",
			children: [hdgMarks.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fd-hdg-mark",
				style: {
					left: `calc(50% + ${m.x}px)`,
					transform: "translateX(-50%)"
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}), m.deg % 10 === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: cardinal(m.deg) }) : null]
			}, `${m.deg}-${m.x}`)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `fd-hdg-box fd-num${heading == null ? " flagged" : ""}`,
				children: heading == null ? "---" : fmtHdg(heading)
			})]
		})]
	});
}
function tapeMarks(value, step, px, min, max) {
	const from = Math.max(min, Math.floor((value - 80) / step) * step);
	const to = Math.min(max, Math.ceil((value + 80) / step) * step);
	const marks = [];
	for (let v = from; v <= to; v += step) marks.push({
		v,
		y: (value - v) * px
	});
	return marks;
}
function Panels({ panel, onClose, icao, onIcao, metar, loading, onReload, fuel, onFuel, customs, onAdd, onRemove }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fd-sheet",
		onClick: onClose,
		role: "presentation",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fd-card",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": titleOf(panel),
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "fd-head-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: titleOf(panel) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "fd-key",
						style: {
							minHeight: "2.5rem",
							minWidth: "4.5rem"
						},
						onClick: onClose,
						children: "CLOSE"
					})]
				}),
				panel === "wx" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Weather, {
					icao,
					onIcao,
					metar,
					loading,
					onReload
				}) : null,
				panel === "apps" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Apps, {
					customs,
					onAdd,
					onRemove
				}) : null,
				panel === "dial" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dial, {}) : null,
				panel === "sms" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sms, {}) : null,
				panel === "search" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search$1, {}) : null,
				panel === "fuel" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Fuel, {
					fuel,
					onFuel
				}) : null
			]
		})
	});
}
function titleOf(panel) {
	if (panel === "wx") return "WEATHER";
	if (panel === "apps") return "APPS";
	if (panel === "dial") return "CALL";
	if (panel === "sms") return "MESSAGE";
	if (panel === "search") return "SEARCH";
	return "FUEL";
}
function Weather({ icao, onIcao, metar, loading, onReload }) {
	const [draft, setDraft] = (0, import_react.useState)(icao);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "fd-field",
			onSubmit: (e) => {
				e.preventDefault();
				const next = draft.trim().toUpperCase();
				if (!/^[A-Z0-9]{3,4}$/.test(next)) return;
				onIcao(next);
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				"aria-label": "ICAO station",
				value: draft,
				maxLength: 4,
				autoCapitalize: "characters",
				spellCheck: false,
				onChange: (e) => setDraft(e.target.value.toUpperCase())
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "submit",
				className: "fd-key",
				style: { minWidth: "4.5rem" },
				children: "LOAD"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fd-chips",
			children: PRESETS.map((code) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: `fd-chip fd-num${code === icao ? " on" : ""}`,
				onClick: () => {
					setDraft(code);
					onIcao(code);
				},
				children: code
			}, code))
		}),
		loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "fd-micro fd-pulse",
			children: "Fetching METAR…"
		}) : null,
		metar && !metar.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "fd-bad",
			children: metar.error
		}) : null,
		metar && metar.ok ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fd-head-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fd-num fd-icao",
					children: metar.icao
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "fd-micro fd-dim",
					children: metar.name
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: `fd-cat ${metar.fltCat}`,
					children: metar.fltCat
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fd-grid fd-num",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
						k: "Wind",
						v: `${metar.wind} KT`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
						k: "Vis",
						v: metar.vis
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
						k: "Temp",
						v: `${metar.temp} °C`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
						k: "Altim",
						v: metar.altim
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
						k: "Sky",
						v: metar.clouds
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
						k: "Weather",
						v: metar.wx
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
						k: "Obs",
						v: metar.time
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
						k: "Age",
						v: metar.ageMin > 90 ? `${metar.ageMin}m stale` : `${metar.ageMin}m`
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "fd-raw",
				children: metar.raw
			})
		] }) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "fd-key",
			onClick: onReload,
			children: "REFRESH"
		})
	] });
}
function Cell({ k, v }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fd-micro fd-dim",
		children: k
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: v })] });
}
function Apps({ customs, onAdd, onRemove }) {
	const [q, setQ] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [href, setHref] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const query = q.trim().toLowerCase();
	const all = [...BUILTINS, ...customs].filter((a) => !query || a.name.toLowerCase().includes(query) || a.href.toLowerCase().includes(query));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			"aria-label": "Filter apps",
			placeholder: "Filter",
			value: q,
			onChange: (e) => setQ(e.target.value),
			style: fieldStyle
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fd-apps",
			children: all.map((app) => {
				const custom = customs.some((c) => c.id === app.id);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					className: "fd-key fd-app",
					href: app.href,
					target: "_blank",
					rel: "noopener noreferrer",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "code",
							children: codeOf(app.name)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fd-micro",
							children: app.name
						}),
						custom ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fd-x",
							role: "button",
							"aria-label": `Remove ${app.name}`,
							onClick: (e) => {
								e.preventDefault();
								e.stopPropagation();
								onRemove(app.id);
							},
							children: "×"
						}) : null
					]
				}, app.id);
			})
		}),
		all.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			style: { color: "var(--color-dim)" },
			children: "No matching pins."
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "fd-field",
			style: { flexDirection: "column" },
			onSubmit: (e) => {
				e.preventDefault();
				const url = safeHttpUrl(href);
				const label = name.trim();
				if (!label || !url) {
					setErr("Need a name and an http(s) link.");
					return;
				}
				setErr("");
				onAdd({
					id: `c_${crypto.randomUUID()}`,
					name: label.slice(0, 18),
					href: url
				});
				setName("");
				setHref("");
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					"aria-label": "Site name",
					placeholder: "Name",
					value: name,
					onChange: (e) => setName(e.target.value),
					style: fieldStyle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					"aria-label": "Site link",
					placeholder: "https://",
					inputMode: "url",
					value: href,
					onChange: (e) => setHref(e.target.value),
					style: fieldStyle
				}),
				err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "fd-bad",
					children: err
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "fd-key",
					children: "PIN SITE"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "fd-micro fd-dim",
			children: "Pins open in the browser. Installed phone apps stay on the system launcher."
		})
	] });
}
var fieldStyle = {
	minHeight: "2.75rem",
	padding: "0 0.75rem",
	borderRadius: "var(--radius-key)",
	border: "1px solid var(--color-edge)",
	background: "var(--color-void)",
	width: "100%"
};
function Dial() {
	const [n, setN] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fd-num fd-dial",
			children: n || " "
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fd-pad",
			children: [
				"1",
				"2",
				"3",
				"4",
				"5",
				"6",
				"7",
				"8",
				"9",
				"*",
				"0",
				"#"
			].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "fd-key",
				onClick: () => setN((v) => (v + k).slice(0, 18)),
				children: k
			}, k))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fd-field",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "fd-key",
				onClick: () => setN((v) => v.slice(0, -1)),
				children: "DEL"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "fd-key",
				href: n ? `tel:${n}` : void 0,
				"aria-disabled": !n,
				style: {
					pointerEvents: n ? "auto" : "none",
					opacity: n ? 1 : .4,
					textDecoration: "none"
				},
				children: "CALL"
			})]
		})
	] });
}
function Sms() {
	const [n, setN] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const href = `sms:${encodeURIComponent(n)}${body ? `?body=${encodeURIComponent(body)}` : ""}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "fd-field",
		style: { flexDirection: "column" },
		onSubmit: (e) => e.preventDefault(),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				"aria-label": "Number",
				inputMode: "tel",
				placeholder: "Number",
				value: n,
				onChange: (e) => setN(e.target.value),
				style: fieldStyle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				"aria-label": "Message",
				placeholder: "Message",
				value: body,
				onChange: (e) => setBody(e.target.value),
				style: fieldStyle
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				className: "fd-key",
				href: n ? href : void 0,
				style: {
					textDecoration: "none",
					pointerEvents: n ? "auto" : "none",
					opacity: n ? 1 : .4
				},
				children: "OPEN MESSAGES"
			})
		]
	});
}
function Search$1() {
	const [q, setQ] = (0, import_react.useState)("");
	const href = `https://www.google.com/search?q=${encodeURIComponent(q.trim())}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		className: "fd-field",
		onSubmit: (e) => {
			e.preventDefault();
			if (q.trim()) window.open(href, "_blank", "noopener,noreferrer");
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			"aria-label": "Search the web",
			placeholder: "Search",
			value: q,
			onChange: (e) => setQ(e.target.value)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "submit",
			className: "fd-key",
			style: { minWidth: "4.5rem" },
			disabled: !q.trim(),
			children: "GO"
		})]
	});
}
function Fuel({ fuel, onFuel }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "fd-dim",
			children: "Reminder only — set fuel remaining before the flight. The phone cannot read a tank."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fd-num fd-amber fd-fuel-read",
			children: [fuel, "%"]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			"aria-label": "Fuel remaining",
			type: "range",
			min: 0,
			max: 100,
			value: fuel,
			onChange: (e) => onFuel(Number(e.target.value))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fd-chips",
			children: [
				25,
				50,
				75,
				100
			].map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				className: `fd-chip fd-num${n === fuel ? " on" : ""}`,
				onClick: () => onFuel(n),
				children: [n, "%"]
			}, n))
		})
	] });
}
function clamp(n, lo, hi) {
	return Math.max(lo, Math.min(hi, n));
}
function useShip() {
	const [pitch, setPitch] = (0, import_react.useState)(0);
	const [roll, setRoll] = (0, import_react.useState)(0);
	const [live, setLive] = (0, import_react.useState)(false);
	const [heading, setHeading] = (0, import_react.useState)(null);
	const [headingLive, setHeadingLive] = (0, import_react.useState)(false);
	const [fix, setFix] = (0, import_react.useState)(null);
	const [battery, setBattery] = (0, import_react.useState)(null);
	const [charging, setCharging] = (0, import_react.useState)(false);
	const [needsGesture, setNeedsGesture] = (0, import_react.useState)(false);
	const raw = (0, import_react.useRef)({
		beta: 65,
		gamma: 0
	});
	const cageRef = (0, import_react.useRef)({
		pitch: 0,
		roll: 0
	});
	const altRef = (0, import_react.useRef)(null);
	const liveRef = (0, import_react.useRef)(false);
	const apply = (0, import_react.useCallback)((e) => {
		if (e.beta == null || e.gamma == null) return;
		if (e.beta === 0 && e.gamma === 0 && !e.absolute && typeof e.webkitCompassHeading !== "number") return;
		raw.current = {
			beta: e.beta,
			gamma: e.gamma
		};
		const nextPitch = clamp(e.beta - 65 - cageRef.current.pitch, -30, 30);
		const nextRoll = clamp(e.gamma - cageRef.current.roll, -60, 60);
		setPitch(nextPitch);
		setRoll(nextRoll);
		if (!liveRef.current) {
			liveRef.current = true;
			setLive(true);
		}
		if (typeof e.webkitCompassHeading === "number" && !Number.isNaN(e.webkitCompassHeading)) {
			setHeading((e.webkitCompassHeading % 360 + 360) % 360);
			setHeadingLive(true);
		} else if (e.absolute && e.alpha != null) {
			setHeading((360 - e.alpha + 360) % 360);
			setHeadingLive(true);
		}
	}, []);
	(0, import_react.useEffect)(() => {
		const Doe = DeviceOrientationEvent;
		setNeedsGesture(typeof Doe.requestPermission === "function");
		let frame = 0;
		let pending = null;
		const onOri = (event) => {
			pending = event;
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				if (pending) apply(pending);
			});
		};
		window.addEventListener("deviceorientationabsolute", onOri, true);
		window.addEventListener("deviceorientation", onOri, true);
		const nav = navigator;
		let batt = null;
		const readBatt = () => {
			if (!batt) return;
			setBattery(Math.round(batt.level * 100));
			setCharging(batt.charging);
		};
		if (nav.getBattery) nav.getBattery().then((b) => {
			batt = b;
			readBatt();
			b.addEventListener("levelchange", readBatt);
			b.addEventListener("chargingchange", readBatt);
		}).catch(() => {});
		return () => {
			window.removeEventListener("deviceorientationabsolute", onOri, true);
			window.removeEventListener("deviceorientation", onOri, true);
			if (frame) cancelAnimationFrame(frame);
		};
	}, [apply]);
	(0, import_react.useEffect)(() => {
		if (live) return;
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let raf = 0;
		const t0 = performance.now();
		const loop = (t) => {
			if (liveRef.current) return;
			const s = (t - t0) / 1e3;
			setPitch(Math.sin(s * .33) * 5);
			setRoll(Math.sin(s * .21) * 9);
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	}, [live]);
	(0, import_react.useEffect)(() => {
		if (!navigator.geolocation) return;
		const watch = navigator.geolocation.watchPosition((pos) => {
			const altM = pos.coords.altitude;
			const altFt = altM == null ? null : altM * 3.28084;
			const spd = pos.coords.speed;
			const speedKt = spd == null || Number.isNaN(spd) ? null : Math.max(0, spd * 1.94384);
			let vsFpm = null;
			if (altFt != null) {
				const prev = altRef.current;
				const now = pos.timestamp || Date.now();
				if (prev && now > prev.t) {
					const dt = (now - prev.t) / 1e3;
					if (dt > .4 && dt < 20) vsFpm = (altFt - prev.alt) / dt * 60;
				}
				altRef.current = {
					t: now,
					alt: altFt
				};
			}
			setFix({
				lat: pos.coords.latitude,
				lon: pos.coords.longitude,
				speedKt,
				altFt,
				vsFpm
			});
		}, () => {}, {
			enableHighAccuracy: true,
			maximumAge: 2e3,
			timeout: 12e3
		});
		return () => navigator.geolocation.clearWatch(watch);
	}, []);
	return {
		pitch,
		roll,
		live,
		heading,
		headingLive,
		fix,
		battery,
		charging,
		needsGesture,
		cage: (0, import_react.useCallback)(() => {
			cageRef.current = {
				pitch: raw.current.beta - 65,
				roll: raw.current.gamma
			};
			if (liveRef.current) {
				setPitch(0);
				setRoll(0);
			}
		}, []),
		arm: (0, import_react.useCallback)(async () => {
			const Doe = DeviceOrientationEvent;
			if (typeof Doe.requestPermission === "function") try {
				if (await Doe.requestPermission() !== "granted") return;
			} catch {
				return;
			}
			navigator.geolocation?.getCurrentPosition(() => {}, () => {}, { enableHighAccuracy: true });
		}, [])
	};
}
var MONTHS = [
	"JAN",
	"FEB",
	"MAR",
	"APR",
	"MAY",
	"JUN",
	"JUL",
	"AUG",
	"SEP",
	"OCT",
	"NOV",
	"DEC"
];
function pad(n) {
	return String(n).padStart(2, "0");
}
function Deck() {
	const ship = useShip();
	const [now, setNow] = (0, import_react.useState)(null);
	const [icao, setIcao] = (0, import_react.useState)(DEFAULT_PREFS.icao);
	const [fuel, setFuel] = (0, import_react.useState)(DEFAULT_PREFS.fuel);
	const [customs, setCustoms] = (0, import_react.useState)(DEFAULT_PREFS.customs);
	const [recents, setRecents] = (0, import_react.useState)(DEFAULT_PREFS.recents);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [panel, setPanel] = (0, import_react.useState)(null);
	const [metar, setMetar] = (0, import_react.useState)(null);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [reload, setReload] = (0, import_react.useState)(0);
	const [slew, setSlew] = (0, import_react.useState)(null);
	const [timerOn, setTimerOn] = (0, import_react.useState)(false);
	const [timerBase, setTimerBase] = (0, import_react.useState)(0);
	const [timerSince, setTimerSince] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const prefs = loadPrefs();
		setIcao(prefs.icao);
		setFuel(prefs.fuel);
		setCustoms(prefs.customs);
		setRecents(prefs.recents);
		setReady(true);
		setNow(Date.now());
		const id = window.setInterval(() => setNow(Date.now()), 1e3);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		savePrefs({
			icao,
			fuel,
			customs,
			recents
		});
	}, [
		ready,
		icao,
		fuel,
		customs,
		recents
	]);
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		let cancel = false;
		setLoading(true);
		fetchMetar({ data: { icao } }).then((result) => {
			if (!cancel) setMetar(result);
		}).catch(() => {
			if (!cancel) setMetar({
				ok: false,
				icao,
				error: "Could not reach the weather service"
			});
		}).finally(() => {
			if (!cancel) setLoading(false);
		});
		return () => {
			cancel = true;
		};
	}, [
		icao,
		ready,
		reload
	]);
	(0, import_react.useEffect)(() => {
		if (!ready) return;
		const id = window.setInterval(() => setReload((n) => n + 1), 3e5);
		return () => window.clearInterval(id);
	}, [ready]);
	(0, import_react.useEffect)(() => {
		if (!panel) return;
		const onKey = (e) => {
			if (e.key === "Escape") setPanel(null);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [panel]);
	const zulu = now == null ? "--:--:--" : `${pad(new Date(now).getUTCHours())}:${pad(new Date(now).getUTCMinutes())}:${pad(new Date(now).getUTCSeconds())}`;
	const lcl = now == null ? "--:--" : `${pad(new Date(now).getHours())}:${pad(new Date(now).getMinutes())}`;
	const date = now == null ? "---" : `${new Date(now).getUTCDate()} ${MONTHS[new Date(now).getUTCMonth()]}`;
	const elapsedMs = timerBase + (timerOn && timerSince != null && now != null ? now - timerSince : 0);
	const et = fmtEt(elapsedMs);
	const report = metar && metar.ok ? metar : null;
	const wxLamp = !metar || loading ? "" : !metar.ok ? "bad" : metar.ageMin > 90 ? "warn" : "on";
	const attitude = ship.live ? {
		pitch: ship.pitch,
		roll: ship.roll
	} : slew ?? {
		pitch: ship.pitch,
		roll: ship.roll
	};
	const chooseIcao = (code) => {
		const next = code.toUpperCase();
		setIcao(next);
		setRecents((prev) => [next, ...prev.filter((c) => c !== next)].slice(0, 8));
	};
	const mapHref = (() => {
		if (ship.fix) return `https://maps.google.com/?q=${ship.fix.lat},${ship.fix.lon}`;
		if (report?.lat != null && report.lon != null) return `https://maps.google.com/?q=${report.lat},${report.lon}`;
		return "https://maps.google.com";
	})();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "fd-stage",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fd-frame",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "fd-head",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "fd-head-row",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "fd-word fd-micro",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, {
										size: 16,
										"aria-hidden": "true"
									}), "FLT DECK"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "fd-micro fd-dim",
									children: [date, " Z"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "fd-num fd-micro fd-amber fd-et",
									onClick: () => {
										if (!timerOn && timerBase === 0) {
											setTimerSince(Date.now());
											setTimerOn(true);
										} else if (timerOn) {
											setTimerBase(elapsedMs);
											setTimerSince(null);
											setTimerOn(false);
										} else {
											setTimerSince(Date.now());
											setTimerOn(true);
										}
									},
									children: ["ET ", et]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "fd-head-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "fd-num fd-zulu",
								suppressHydrationWarning: true,
								children: [zulu, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "fd-micro fd-amber fd-z",
									children: "Z"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "fd-num fd-dim",
								children: [
									lcl,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "fd-micro",
										children: "LCL"
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "fd-lamps",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `fd-lamp${ship.live ? " on" : " warn"}`,
									children: ship.live ? "ATT" : "SIM"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `fd-lamp${ship.fix ? " on" : ""}`,
									children: ship.fix ? "GPS" : "NO GPS"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `fd-lamp ${wxLamp}`.trim(),
									children: report ? report.fltCat : loading ? "WX" : "WX"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `fd-lamp${ship.battery != null && ship.battery > 20 ? " on" : ship.battery != null ? " warn" : ""}`,
									children: ["BATT ", ship.battery == null ? "--" : `${ship.battery}${ship.charging ? "+" : ""}`]
								}),
								ship.needsGesture && !ship.live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "fd-lamp warn",
									onClick: () => void ship.arm(),
									children: "ARM"
								}) : null,
								timerBase > 0 && !timerOn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "fd-lamp",
									onClick: () => {
										setTimerBase(0);
										setTimerSince(null);
									},
									children: "RST"
								}) : null
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pfd, {
					pitch: attitude.pitch,
					roll: attitude.roll,
					heading: ship.headingLive ? ship.heading : null,
					speedKt: ship.fix?.speedKt ?? null,
					altFt: ship.fix?.altFt ?? null,
					vsFpm: ship.fix?.vsFpm ?? null,
					sim: !ship.live,
					onSlew: (pitch, roll) => {
						if (!ship.live) setSlew({
							pitch,
							roll
						});
					},
					onCage: () => {
						setSlew(null);
						ship.cage();
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "fd-wx",
					onClick: () => setPanel("wx"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "fd-head-row",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fd-num fd-icao",
							children: icao
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `fd-cat ${report?.fltCat ?? "UNK"}`,
							children: loading && !report ? "…" : report?.fltCat ?? "NO WX"
						})]
					}), report ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "fd-micro fd-dim",
							children: report.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "fd-num fd-wx-line",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [report.wind, " KT"] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: report.vis }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: report.temp })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "fd-num fd-wx-line fd-dim",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: report.altim }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: report.clouds }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: report.time })
							]
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: loading ? "fd-pulse fd-dim" : "fd-bad",
						children: loading ? "Loading METAR" : metar && !metar.ok ? metar.error : "Tap to load weather"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					className: "fd-fuel",
					onClick: () => setPanel("fuel"),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fd-micro",
							children: "Fuel"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "fd-fuel-track",
							"aria-hidden": "true",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: fuel <= 20 ? "low" : "",
								style: { width: `${fuel}%` }
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "fd-num",
							children: [fuel, "%"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "fd-dock",
					"aria-label": "Launcher",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "fd-key",
							onClick: () => setPanel("dial"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
								className: "ico",
								size: 18,
								"aria-hidden": "true"
							}), "CALL"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							className: "fd-key",
							href: mapHref,
							target: "_blank",
							rel: "noopener noreferrer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPinned, {
								className: "ico",
								size: 18,
								"aria-hidden": "true"
							}), "MAP"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "fd-key",
							onClick: () => setPanel("search"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "ico",
								size: 18,
								"aria-hidden": "true"
							}), "SRCH"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "fd-key",
							onClick: () => setPanel("sms"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageSquare, {
								className: "ico",
								size: 18,
								"aria-hidden": "true"
							}), "MSG"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "fd-key",
							onClick: () => setPanel("apps"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, {
								className: "ico",
								size: 18,
								"aria-hidden": "true"
							}), "APPS"]
						})
					]
				}),
				panel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panels, {
					panel,
					onClose: () => setPanel(null),
					icao,
					onIcao: chooseIcao,
					metar,
					loading,
					onReload: () => setReload((n) => n + 1),
					fuel,
					onFuel: setFuel,
					customs,
					onAdd: (s) => setCustoms((prev) => [s, ...prev].slice(0, 24)),
					onRemove: (id) => setCustoms((prev) => prev.filter((s) => s.id !== id))
				}) : null
			]
		})
	});
}
function fmtEt(ms) {
	const s = Math.floor(ms / 1e3);
	const hh = Math.floor(s / 3600);
	const mm = Math.floor(s % 3600 / 60);
	const ss = s % 60;
	return hh > 0 ? `${pad(hh)}:${pad(mm)}:${pad(ss)}` : `${pad(mm)}:${pad(ss)}`;
}
var SplitComponent = Deck;
//#endregion
export { SplitComponent as component };
