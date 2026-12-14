import type { ScanEvent } from "@huefont/core";

export type Emit = (event: ScanEvent) => void;

export const noopEmit: Emit = () => {};
