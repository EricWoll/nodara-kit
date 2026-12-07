import type { ComponentDoc } from "../types";

export const filedrop: ComponentDoc = {
  slug: "file-drop",
  name: "FileDrop",
  icon: "filedrop",
  tagline: "A zone that takes files dropped, picked or pasted, with nothing drawn on it.",
  intro: [
    "`FileDrop` is a drop zone with no styling. It takes files that are dropped on it, chosen with a button or pasted, sorts them by your rules, holds the ones it accepts and tells you about the ones it doesn’t. What it looks like is yours: it sets `data-dragging`, `data-rejecting`, `data-disabled` and `data-filled` on the element, and the rest is your markup.",
    "The hard parts are done. The drag state doesn’t flicker as the pointer crosses the zone’s children. Only drags that carry files take part, so text and links go on being text and links. Dropped folders are read, or refused with a reason, instead of arriving as a file that can’t be opened. And a real `<input type=\"file\">` is kept in step with the list, so the zone works inside a plain form: the files are sent under `name`, `required` works, and a reset empties it.",
  ],
  file: "components/ui/fileDrop/fileDrop.components.tsx",
  importNames: ["FileDrop", "useFileDrop", "formatFileSize"],
  parts: [
    { name: "FileDrop", interfaces: ["FileDropProps"] },
    { name: "FileDropTrigger", interfaces: ["FileDropTriggerProps"] },
    { name: "FileDropIndicator", interfaces: ["FileDropIndicatorProps"] },
    { name: "useFileDrop", interfaces: ["FileDropContextValue"] },
    { name: "FileDropEvent", interfaces: ["FileDropEvent"] },
    { name: "FileRejection", interfaces: ["FileRejection"] },
  ],
  sections: [
    {
      id: "file-drop/basic",
      title: "A zone, a button and a list",
      text: "The zone is a `div`. Style `data-dragging` to show that files are over it, and put a `FileDrop.Trigger` in it: the button that opens the picker, and how anyone who can’t drag, or is on a phone, adds files. What the zone holds is read with `useFileDrop()` from anything inside it. Drop a few files, then take one out.",
      uses: ["multiple", "onValueChange"],
    },
    {
      id: "file-drop/rules",
      title: "Types, sizes and how many",
      text: "`accept` is what an `<input accept>` takes: extensions, types and `image/*`-style kinds. `maxSize`, `minSize` and `maxFiles` say the rest, `validate` is your own rule, and a repeated file is turned away as a `duplicate`. A file that fails says why, with a code per reason, in `rejections`: the words are yours. While files are being dragged the browser says how many, and of what type, so `data-rejecting` can warn before the drop. Try a Word file, a photo, an empty file, and four pictures at once.",
      uses: ["accept", "maxSize", "minSize", "maxFiles", "validate"],
    },
    {
      id: "file-drop/folders",
      title: "Folders",
      text: "With `directories` a dropped folder is opened and the files in it are taken, each with its path in `webkitRelativePath`, in name order, without the clutter a file manager leaves (`.DS_Store`, `Thumbs.db`). Without it a folder is turned away as `directory`, because the browser hands over a folder as a file that can’t be read. `FileDrop.Trigger directory` opens the folder picker, and a folder chosen there is treated the same way (`tidyFolderFiles`).",
      uses: ["directories"],
    },
    {
      id: "file-drop/preview",
      title: "Pictures, and pasting",
      text: "`useObjectUrl` makes a URL to show a file and gives it back when the file goes, which is the part that is forgotten: a preview that is never revoked keeps its file in memory. `paste` takes pictures from the clipboard as well (focus the button, then press Ctrl or Cmd and V after copying a screenshot or an image).",
      uses: ["paste", "accept"],
    },
    {
      id: "file-drop/form",
      title: "In a form",
      text: "Give the zone a `name` and the files are sent with the rest of the form, with no state to read: `FormData` has them. `required` stops the form being sent without one, and the browser says so, pointing at the input. A reset empties the zone. Drop something, send it, and reset.",
      uses: ["name", "required"],
    },
    {
      id: "file-drop/page",
      title: "Anywhere on the page",
      text: "With `page` the whole page is the drop target, and the zone is where the overlay goes. It is shown while files are over the page and covers it with `FileDrop.Indicator`. The example runs in a frame, so the page is the frame: drag files over it from your computer.",
      uses: ["page"],
      frame: { height: 260 },
    },
    {
      id: "file-drop/upload",
      title: "Upload as they arrive",
      text: "`onFiles` runs once for each arrival, with only what was taken, so it is the place to start an upload. If you don’t want the zone to keep the files, control it with an empty list that never changes, and every arrival is only what is new. The progress list is the page’s own.",
      uses: ["onFiles", "value"],
    },
  ],
  keyboard: [
    ["Tab", "Focus the trigger. The zone has nothing to focus: everything a drop does, the button does."],
    ["Enter, Space", "On the trigger: open the file picker."],
    ["Ctrl or Cmd + V", "With `paste`: take a file from the clipboard, while focus is inside the zone (or anywhere, with `page`)."],
  ],
  notes: [
    "FileDrop has no look to remove: it draws nothing. Style the zone with `className` and the state attributes (`data-dragging`, `data-rejecting`, `data-disabled`, `data-filled`), or with `data-slot` selectors: `file-drop`, `file-drop-trigger` and `file-drop-indicator` (which has `data-active`).",
    "The zone is not a button and doesn’t pretend to be one: a drag can’t be done from a keyboard. Always give it a `FileDrop.Trigger`, say in text what is accepted, and put the list and the errors in an element with `role=\"status\"` so they are announced.",
    "During a drag the browser tells how many files there are and their types, never their names or sizes. So `data-rejecting` is a hint (a PDF over a pictures-only zone) and not a refusal: a drop is always accepted, and `rejections` says afterwards what was turned away. A file that is too big, or has the wrong extension, can only be known at the drop.",
    "The zone holds what it accepted. With `multiple` files add up and `maxFiles` counts them; without it a new file replaces the old one, unless the new one is turned away. `rejections` are those of the last arrival only, and a clean one clears them. To hold nothing, control the list with a constant empty array.",
    "Files from the picker and the clipboard go through the same rules as a drop. The input the picker fills is then made to hold only what was kept, so a form never sends a file the rules turned away.",
    "`page` listens on the document, and so stops a file dropped beside the zone from making the browser open it in place of your page. Several zones can share a page: a drop is taken once, by the innermost one that wants it.",
    "The hidden input is rendered beside the zone, with `sr-only`, out of the tab order and hidden from assistive technology, because a form that can’t be sent for want of a file has to be able to point at it. `accept`, `capture` (to take a photo on a phone), `form` and `name` go to it.",
    "A callback that throws (`onFiles`, `onValueChange`, `validate`) is reported to `window.onerror`, and the files are still taken. A folder that is still being read when the zone unmounts is dropped without a sound.",
    "For a zone of your own markup use `asChild`, which makes the one child element the zone. The trigger has it too, for a link or a bigger target. The pieces under it are `useFileDropTarget` (the drag state), `readTransfer` and `filterFiles` (the folders and the rules) and `formatFileSize`.",
  ],
  related: ["hook:useFileDropTarget", "hook:useObjectUrl", "tool:filterFiles", "tool:readTransfer", "tool:formatFileSize", "context:file-drop", "sortable"],
};
