/** Lets a browser test read live numbers. Does nothing unless the test sets `window.__stageProbe`. */
export function probe(read: () => unknown) {
  const hook = (window as { __stageProbe?: (sample: unknown) => void }).__stageProbe;
  if (hook) hook(read());
}
