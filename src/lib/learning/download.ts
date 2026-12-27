/**
 * Hands the reader a file made in the page. Firefox ignores a click on an
 * anchor that is not in the document, and revoking the URL synchronously can
 * cancel the download before it starts, so the anchor is attached for the
 * click and the URL is released a second later.
 */
export function downloadFile(name: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
