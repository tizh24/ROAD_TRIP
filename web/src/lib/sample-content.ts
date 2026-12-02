/**
 * TODO(real-content): the landing still carries invented numbers, quotes and people (see `TODO(hardcode)` in
 * features/community/components/landing/editorial-content.ts). They are shown while designing (dev, preview) and
 * hidden in production, so nothing made up ships by accident.
 * Turn them on in production only on purpose: NEXT_PUBLIC_SHOW_SAMPLE_CONTENT=true.
 */
export const showSampleContent =
  process.env.NEXT_PUBLIC_SHOW_SAMPLE_CONTENT === "true" ||
  (process.env.NEXT_PUBLIC_SHOW_SAMPLE_CONTENT !== "false" && process.env.NODE_ENV !== "production");
