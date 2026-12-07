/**
 * Revoking the object URL synchronously after click() can cancel the download
 * in some browsers: the click only *schedules* the navigation. FileSaver.js
 * waits 40s for the same reason. A small JSON blob costs nothing to hold.
 */
const REVOKE_DELAY_MS = 40_000;

export function downloadJSONFile<T>(data: T, filename: string): void {
  const base = filename.trim() || "download";
  const name = base.toLowerCase().endsWith(".json") ? base : `${base}.json`;

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}
