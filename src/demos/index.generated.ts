// Written by `npm run extract-api` (src/scripts/extract-api.mjs) from the `*.demo.tsx` files in this folder. Don't edit it.
import type { ComponentType } from "react";

import d0 from "./accordion/always-open.demo";
import d1 from "./accordion/as-child.demo";
import d2 from "./accordion/basic.demo";
import d3 from "./accordion/collapsible.demo";
import d4 from "./accordion/controlled.demo";
import d5 from "./accordion/disabled.demo";
import d6 from "./accordion/find-in-page.demo";
import d7 from "./accordion/multiple.demo";
import d8 from "./accordion/nested.demo";
import d9 from "./autocomplete/async.demo";
import d10 from "./autocomplete/basic.demo";
import d11 from "./autocomplete/controlled.demo";
import d12 from "./autocomplete/form.demo";
import d13 from "./autocomplete/groups.demo";
import d14 from "./autocomplete/in-dialog.demo";
import d15 from "./autocomplete/links.demo";
import d16 from "./autocomplete/open-control.demo";
import d17 from "./autocomplete/pairing.demo";
import d18 from "./autocomplete/search-box.demo";
import d19 from "./autocomplete/sync.demo";
import d20 from "./breadcrumb/basic.demo";
import d21 from "./breadcrumb/collapse.demo";
import d22 from "./breadcrumb/ellipsis.demo";
import d23 from "./breadcrumb/path.demo";
import d24 from "./breadcrumb/provider.demo";
import d25 from "./breadcrumb/seo.demo";
import d26 from "./breadcrumb/siblings.demo";
import d27 from "./breadcrumb/styling.demo";
import d28 from "./collapsible/animation.demo";
import d29 from "./collapsible/as-child.demo";
import d30 from "./collapsible/basic.demo";
import d31 from "./collapsible/controlled.demo";
import d32 from "./collapsible/disabled.demo";
import d33 from "./collapsible/find-in-page.demo";
import d34 from "./collapsible/keep-mounted.demo";
import d35 from "./contexts/basic-json/list.demo";
import d36 from "./contexts/dismissal/layers.demo";
import d37 from "./contexts/keyboard-engine/live.demo";
import d38 from "./contexts/navigation-bar/state.demo";
import d39 from "./dialog/basic.demo";
import d40 from "./dialog/form.demo";
import d41 from "./dialog/layers.demo";
import d42 from "./dialog/required.demo";
import d43 from "./dialog/sizes.demo";
import d44 from "./drawer/filters.demo";
import d45 from "./drawer/sides.demo";
import d46 from "./drawer/sizes.demo";
import d47 from "./dropdown/basic.demo";
import d48 from "./dropdown/free-form.demo";
import d49 from "./dropdown/links.demo";
import d50 from "./dropdown/placement.demo";
import d51 from "./dropdown/submenu.demo";
import d52 from "./dropdown/toggles.demo";
import d53 from "./engines/keyboard/available.demo";
import d54 from "./engines/keyboard/basic.demo";
import d55 from "./engines/keyboard/hold.demo";
import d56 from "./engines/keyboard/palette.demo";
import d57 from "./engines/keyboard/rebind.demo";
import d58 from "./engines/keyboard/routes.demo";
import d59 from "./engines/keyboard/scopes.demo";
import d60 from "./engines/keyboard/sequences.demo";
import d61 from "./file-drop/basic.demo";
import d62 from "./file-drop/folders.demo";
import d63 from "./file-drop/form.demo";
import d64 from "./file-drop/page.demo";
import d65 from "./file-drop/preview.demo";
import d66 from "./file-drop/rules.demo";
import d67 from "./file-drop/upload.demo";
import d68 from "./hooks/useAnchoredPosition/basic.demo";
import d69 from "./hooks/useBreakpoint/basic.demo";
import d70 from "./hooks/useControllableState/basic.demo";
import d71 from "./hooks/useDrag/basic.demo";
import d72 from "./hooks/useDrag/bounds.demo";
import d73 from "./hooks/useElementSize/basic.demo";
import d74 from "./hooks/useFileDropTarget/basic.demo";
import d75 from "./hooks/useFileDropTarget/page.demo";
import d76 from "./hooks/useKeyHeld/modifiers.demo";
import d77 from "./hooks/useKeyboard/basic.demo";
import d78 from "./hooks/useKeyboard/within.demo";
import d79 from "./hooks/useKeyboardCommands/help.demo";
import d80 from "./hooks/useKeyboardContext/when.demo";
import d81 from "./hooks/useKeyboardPending/hint.demo";
import d82 from "./hooks/useKeyboardScope/stack.demo";
import d83 from "./hooks/useMediaQuery/basic.demo";
import d84 from "./hooks/useModalDialog/basic.demo";
import d85 from "./hooks/useObjectUrl/basic.demo";
import d86 from "./hooks/useOutsidePress/basic.demo";
import d87 from "./hooks/usePopoverVisibility/basic.demo";
import d88 from "./hooks/useResizeObserver/basic.demo";
import d89 from "./hooks/useShortcutRecorder/field.demo";
import d90 from "./hooks/useWindowSize/basic.demo";
import d91 from "./navbar/basic.demo";
import d92 from "./navbar/custom.demo";
import d93 from "./navbar/floating.demo";
import d94 from "./navbar/groups.demo";
import d95 from "./popover/anchor.demo";
import d96 from "./popover/click.demo";
import d97 from "./popover/hover.demo";
import d98 from "./popover/rich.demo";
import d99 from "./popover/timing.demo";
import d100 from "./progress/basic.demo";
import d101 from "./progress/indeterminate.demo";
import d102 from "./progress/steps.demo";
import d103 from "./progress/styling.demo";
import d104 from "./progress/upload.demo";
import d105 from "./resizable/basic.demo";
import d106 from "./resizable/collapse.demo";
import d107 from "./resizable/constraints.demo";
import d108 from "./resizable/controlled.demo";
import d109 from "./resizable/custom.demo";
import d110 from "./resizable/layout.demo";
import d111 from "./resizable/persist.demo";
import d112 from "./resizebox/aspect.demo";
import d113 from "./resizebox/basic.demo";
import d114 from "./resizebox/contain.demo";
import d115 from "./resizebox/controlled.demo";
import d116 from "./resizebox/limits.demo";
import d117 from "./resizebox/observe.demo";
import d118 from "./resizebox/panel.demo";
import d119 from "./searchbar/controlled.demo";
import d120 from "./searchbar/in-form.demo";
import d121 from "./searchbar/live.demo";
import d122 from "./searchbar/prevent-empty.demo";
import d123 from "./searchbar/styles.demo";
import d124 from "./searchbar/submit.demo";
import d125 from "./select/basic.demo";
import d126 from "./select/controlled.demo";
import d127 from "./select/create-new.demo";
import d128 from "./select/filters.demo";
import d129 from "./select/groups.demo";
import d130 from "./select/multiple.demo";
import d131 from "./slot/as-child.demo";
import d132 from "./slot/basic.demo";
import d133 from "./slot/merge.demo";
import d134 from "./sortable/basic.demo";
import d135 from "./sortable/controlled.demo";
import d136 from "./sortable/grid.demo";
import d137 from "./sortable/handle.demo";
import d138 from "./sortable/horizontal.demo";
import d139 from "./state/collections/key.demo";
import d140 from "./state/collections/list.demo";
import d141 from "./state/defaultable/reducer.demo";
import d142 from "./tabs/basic.demo";
import d143 from "./tabs/controlled.demo";
import d144 from "./tabs/keep-mounted.demo";
import d145 from "./tabs/manual.demo";
import d146 from "./tabs/settings.demo";
import d147 from "./tabs/styles.demo";
import d148 from "./tabs/vertical.demo";
import d149 from "./toast/actions.demo";
import d150 from "./toast/basic.demo";
import d151 from "./toast/custom.demo";
import d152 from "./toast/dialog.demo";
import d153 from "./toast/layout.demo";
import d154 from "./toast/promise.demo";
import d155 from "./toast/update.demo";
import d156 from "./tools/cn/basic.demo";
import d157 from "./tools/compileWhen/basic.demo";
import d158 from "./tools/eventToBinding/basic.demo";
import d159 from "./tools/filterFiles/basic.demo";
import d160 from "./tools/formatBinding/basic.demo";
import d161 from "./tools/formatFileSize/basic.demo";
import d162 from "./tools/guard/shape.demo";
import d163 from "./tools/lockBodyScroll/basic.demo";
import d164 from "./tools/lockDragCursor/basic.demo";
import d165 from "./tools/mergeRefs/basic.demo";
import d166 from "./tools/primitives/guards.demo";
import d167 from "./tools/primitives/ids.demo";
import d168 from "./tools/primitives/normalize.demo";
import d169 from "./tools/readTransfer/basic.demo";
import d170 from "./tools/reportError/basic.demo";
import d171 from "./tools/startDrag/basic.demo";
import d172 from "./typewriter/basic.demo";
import d173 from "./typewriter/controls.demo";
import d174 from "./typewriter/cursor.demo";
import d175 from "./typewriter/phrases.demo";
import d176 from "./typewriter/reduced-motion.demo";

/** Every demo, by id: its path in `demos/`, without `.demo.tsx`. Each file starts with "use client". */
export const demos: Record<string, ComponentType> = {
  "accordion/always-open": d0,
  "accordion/as-child": d1,
  "accordion/basic": d2,
  "accordion/collapsible": d3,
  "accordion/controlled": d4,
  "accordion/disabled": d5,
  "accordion/find-in-page": d6,
  "accordion/multiple": d7,
  "accordion/nested": d8,
  "autocomplete/async": d9,
  "autocomplete/basic": d10,
  "autocomplete/controlled": d11,
  "autocomplete/form": d12,
  "autocomplete/groups": d13,
  "autocomplete/in-dialog": d14,
  "autocomplete/links": d15,
  "autocomplete/open-control": d16,
  "autocomplete/pairing": d17,
  "autocomplete/search-box": d18,
  "autocomplete/sync": d19,
  "breadcrumb/basic": d20,
  "breadcrumb/collapse": d21,
  "breadcrumb/ellipsis": d22,
  "breadcrumb/path": d23,
  "breadcrumb/provider": d24,
  "breadcrumb/seo": d25,
  "breadcrumb/siblings": d26,
  "breadcrumb/styling": d27,
  "collapsible/animation": d28,
  "collapsible/as-child": d29,
  "collapsible/basic": d30,
  "collapsible/controlled": d31,
  "collapsible/disabled": d32,
  "collapsible/find-in-page": d33,
  "collapsible/keep-mounted": d34,
  "contexts/basic-json/list": d35,
  "contexts/dismissal/layers": d36,
  "contexts/keyboard-engine/live": d37,
  "contexts/navigation-bar/state": d38,
  "dialog/basic": d39,
  "dialog/form": d40,
  "dialog/layers": d41,
  "dialog/required": d42,
  "dialog/sizes": d43,
  "drawer/filters": d44,
  "drawer/sides": d45,
  "drawer/sizes": d46,
  "dropdown/basic": d47,
  "dropdown/free-form": d48,
  "dropdown/links": d49,
  "dropdown/placement": d50,
  "dropdown/submenu": d51,
  "dropdown/toggles": d52,
  "engines/keyboard/available": d53,
  "engines/keyboard/basic": d54,
  "engines/keyboard/hold": d55,
  "engines/keyboard/palette": d56,
  "engines/keyboard/rebind": d57,
  "engines/keyboard/routes": d58,
  "engines/keyboard/scopes": d59,
  "engines/keyboard/sequences": d60,
  "file-drop/basic": d61,
  "file-drop/folders": d62,
  "file-drop/form": d63,
  "file-drop/page": d64,
  "file-drop/preview": d65,
  "file-drop/rules": d66,
  "file-drop/upload": d67,
  "hooks/useAnchoredPosition/basic": d68,
  "hooks/useBreakpoint/basic": d69,
  "hooks/useControllableState/basic": d70,
  "hooks/useDrag/basic": d71,
  "hooks/useDrag/bounds": d72,
  "hooks/useElementSize/basic": d73,
  "hooks/useFileDropTarget/basic": d74,
  "hooks/useFileDropTarget/page": d75,
  "hooks/useKeyHeld/modifiers": d76,
  "hooks/useKeyboard/basic": d77,
  "hooks/useKeyboard/within": d78,
  "hooks/useKeyboardCommands/help": d79,
  "hooks/useKeyboardContext/when": d80,
  "hooks/useKeyboardPending/hint": d81,
  "hooks/useKeyboardScope/stack": d82,
  "hooks/useMediaQuery/basic": d83,
  "hooks/useModalDialog/basic": d84,
  "hooks/useObjectUrl/basic": d85,
  "hooks/useOutsidePress/basic": d86,
  "hooks/usePopoverVisibility/basic": d87,
  "hooks/useResizeObserver/basic": d88,
  "hooks/useShortcutRecorder/field": d89,
  "hooks/useWindowSize/basic": d90,
  "navbar/basic": d91,
  "navbar/custom": d92,
  "navbar/floating": d93,
  "navbar/groups": d94,
  "popover/anchor": d95,
  "popover/click": d96,
  "popover/hover": d97,
  "popover/rich": d98,
  "popover/timing": d99,
  "progress/basic": d100,
  "progress/indeterminate": d101,
  "progress/steps": d102,
  "progress/styling": d103,
  "progress/upload": d104,
  "resizable/basic": d105,
  "resizable/collapse": d106,
  "resizable/constraints": d107,
  "resizable/controlled": d108,
  "resizable/custom": d109,
  "resizable/layout": d110,
  "resizable/persist": d111,
  "resizebox/aspect": d112,
  "resizebox/basic": d113,
  "resizebox/contain": d114,
  "resizebox/controlled": d115,
  "resizebox/limits": d116,
  "resizebox/observe": d117,
  "resizebox/panel": d118,
  "searchbar/controlled": d119,
  "searchbar/in-form": d120,
  "searchbar/live": d121,
  "searchbar/prevent-empty": d122,
  "searchbar/styles": d123,
  "searchbar/submit": d124,
  "select/basic": d125,
  "select/controlled": d126,
  "select/create-new": d127,
  "select/filters": d128,
  "select/groups": d129,
  "select/multiple": d130,
  "slot/as-child": d131,
  "slot/basic": d132,
  "slot/merge": d133,
  "sortable/basic": d134,
  "sortable/controlled": d135,
  "sortable/grid": d136,
  "sortable/handle": d137,
  "sortable/horizontal": d138,
  "state/collections/key": d139,
  "state/collections/list": d140,
  "state/defaultable/reducer": d141,
  "tabs/basic": d142,
  "tabs/controlled": d143,
  "tabs/keep-mounted": d144,
  "tabs/manual": d145,
  "tabs/settings": d146,
  "tabs/styles": d147,
  "tabs/vertical": d148,
  "toast/actions": d149,
  "toast/basic": d150,
  "toast/custom": d151,
  "toast/dialog": d152,
  "toast/layout": d153,
  "toast/promise": d154,
  "toast/update": d155,
  "tools/cn/basic": d156,
  "tools/compileWhen/basic": d157,
  "tools/eventToBinding/basic": d158,
  "tools/filterFiles/basic": d159,
  "tools/formatBinding/basic": d160,
  "tools/formatFileSize/basic": d161,
  "tools/guard/shape": d162,
  "tools/lockBodyScroll/basic": d163,
  "tools/lockDragCursor/basic": d164,
  "tools/mergeRefs/basic": d165,
  "tools/primitives/guards": d166,
  "tools/primitives/ids": d167,
  "tools/primitives/normalize": d168,
  "tools/readTransfer/basic": d169,
  "tools/reportError/basic": d170,
  "tools/startDrag/basic": d171,
  "typewriter/basic": d172,
  "typewriter/controls": d173,
  "typewriter/cursor": d174,
  "typewriter/phrases": d175,
  "typewriter/reduced-motion": d176,
};
