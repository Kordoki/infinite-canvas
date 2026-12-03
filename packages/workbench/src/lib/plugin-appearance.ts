import type { PluginAppearance } from "@infinite-canvas/plugin-sdk";

export const builtinAppearances: readonly PluginAppearance[] = [
    {
        id: "builtin:theme-light", name: "浅色", description: "暖白画布与中性色控件", mode: "light", useDefaultColors: true,
        background: "#f4f2ed", panel: "#fbfaf7", surface: "#e7e5df", text: "#292524", muted: "#57534e",
        border: "#d6d3ca", accent: "#292524", accentText: "#ffffff",
    },
    {
        id: "builtin:theme-dark", name: "深色", description: "深灰画布与中性色控件", mode: "dark", useDefaultColors: true,
        background: "#181715", panel: "#1f1d1a", surface: "#292524", text: "#f5f5f4", muted: "#d6d3d1",
        border: "#44403c", accent: "#f5f5f4", accentText: "#181715",
    },
    {
        id: "builtin:theme-blue", name: "海盐蓝", description: "浅蓝画布与靛蓝强调色", mode: "light",
        background: "#edf3fa", panel: "#f9fbff", surface: "#dfe9f5", text: "#16263a", muted: "#4e6078",
        border: "#bdcee1", accent: "#2c5294", accentText: "#ffffff",
        canvasTheme: { canvas: { line: "rgba(57, 89, 128, .12)", dot: "rgba(57, 89, 128, .30)" } },
    },
    {
        id: "builtin:theme-teal", name: "松石夜", description: "墨绿画布与松石绿强调色", mode: "dark",
        background: "#101c1c", panel: "#162626", surface: "#223737", text: "#e6f3f0", muted: "#a1b9b5",
        border: "#36514f", accent: "#7ad7c3", accentText: "#102624",
        canvasTheme: { canvas: { line: "rgba(134, 198, 186, .12)", dot: "rgba(134, 198, 186, .28)" } },
    },
];

export function appearanceVariables(p: PluginAppearance): Record<string, string> {
    const variables: Record<string, string> = {
        background: p.background, foreground: p.text, card: p.panel, "card-foreground": p.text,
        popover: p.panel, "popover-foreground": p.text, primary: p.accent, "primary-foreground": p.accentText,
        "workbench-elevated-panel": p.panel, "workbench-elevated-text": p.text,
        secondary: p.surface, "secondary-foreground": p.text, muted: p.surface, "muted-foreground": p.muted,
        accent: p.surface, "accent-foreground": p.text, border: p.border, input: p.border, ring: p.accent,
        sidebar: p.panel, "sidebar-foreground": p.text, "sidebar-primary": p.accent,
        "sidebar-primary-foreground": p.accentText, "sidebar-accent": p.surface,
        "sidebar-accent-foreground": p.text, "sidebar-border": p.border, "sidebar-ring": p.accent,
        "canvas-canvas-background": p.background, "canvas-canvas-dot": p.border, "canvas-canvas-line": p.border,
        "canvas-canvas-selectionStroke": p.accent, "canvas-canvas-selectionFill": `color-mix(in srgb, ${p.accent} 12%, transparent)`,
        "canvas-node-label": p.muted, "canvas-node-fill": p.surface, "canvas-node-panel": p.panel,
        "canvas-node-stroke": p.border, "canvas-node-activeStroke": p.accent, "canvas-node-placeholder": p.muted,
        "canvas-node-text": p.text, "canvas-node-muted": p.muted, "canvas-node-faint": p.muted,
        "canvas-toolbar-panel": p.panel, "canvas-toolbar-border": p.border, "canvas-toolbar-item": p.text,
        "canvas-toolbar-itemHover": p.surface, "canvas-toolbar-activeBg": p.surface, "canvas-toolbar-activeText": p.text,
    };
    for (const [section, colors] of Object.entries(p.canvasTheme ?? {})) {
        for (const [token, value] of Object.entries(colors)) variables[`canvas-${section}-${token}`] = value;
    }
    for (const family of ["stone", "neutral", "zinc", "gray", "slate"]) {
        const light = [p.panel, p.background, p.surface, p.border, p.muted, p.muted, p.muted, p.text, p.text, p.text, p.text];
        const palette = p.mode === "dark" ? light.toReversed() : light;
        [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].forEach((step, i) => { variables[`color-${family}-${step}`] = palette[i]; });
    }
    return variables;
}
