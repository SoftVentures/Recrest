import type { ComponentType } from "react";

import { Box, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";

import { type HTMLMotionProps, motion } from "motion/react";

import { MONO_STACK } from "@/lib/utils/appearance.utils";
import { fontPxToRem, pxToRem, pxToRems } from "@/theme/scale";

export const Root = styled(Box)({
  height: "100%",
  minHeight: 0,
  display: "flex",
  flexDirection: "column",
  overflow: "auto",
  // Reserve scrollbar gutter so width is identical whether the page
  // currently overflows or not — keeps page-swap horizontally stable.
  scrollbarGutter: "stable",
}) as typeof Box;

export const BackBar = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  gap: pxToRem(6),
  padding: pxToRems(12, 24, 0),
  color: theme.palette.text.information,
  fontSize: fontPxToRem(12),
})) as typeof Box;

// eslint-disable-next-line no-restricted-syntax -- native <button> element required for accessibility
export const BackButton = styled("button")(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: pxToRem(6),
  background: "transparent",
  border: 0,
  padding: pxToRem(4),
  color: "inherit",
  fontFamily: "inherit",
  fontSize: fontPxToRem(12),
  cursor: "pointer",
  borderRadius: 8,
  "&:hover": { color: theme.palette.text.primary },
  "&:focus-visible": {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2,
  },
}));

export const Content = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(2),
  padding: theme.spacing(3),
  // Intentionally no `flex: 1` here: the Root above is the scroll surface
  // and we want Content's height to be driven by its children + padding.
  // With `flex: 1`, Content gets clamped to Root's viewport height and
  // tall children visually escape its box — leaving paddingBottom above
  // the last visible card instead of below it.
})) as typeof Box;

export const Header = styled(Box)(({ theme }) => ({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-start",
  gap: pxToRem(16),
  padding: pxToRem(20),
  borderRadius: 8,
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
})) as typeof Box;

export const HeaderBody = styled(Box)({
  flex: 1,
  minWidth: 0,
}) as typeof Box;

export const TitleRow = styled(Box)({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: pxToRem(12),
}) as typeof Box;

export const RepoName = styled(Typography)(({ theme }) => ({
  fontSize: fontPxToRem(24),
  fontWeight: 700,
  lineHeight: 30 / 24,
  color: theme.palette.text.primary,
  letterSpacing: "-0.02em",
})) as typeof Typography;

export const LangPill = styled(Box)(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: pxToRem(6),
  padding: pxToRems(2, 8),
  borderRadius: 100,
  border: `1px solid ${theme.palette.divider}`,
  fontSize: fontPxToRem(11),
  fontWeight: 500,
  color: theme.palette.primary.main,
})) as typeof Box;

export const LangDot = styled(Box)(({ theme }) => ({
  display: "inline-block",
  width: pxToRem(8),
  height: pxToRem(8),
  borderRadius: "50%",
  background: theme.palette.primary.main,
})) as typeof Box;

export const PathText = styled(Typography)(({ theme }) => ({
  marginTop: pxToRem(4),
  fontFamily: MONO_STACK,
  fontSize: fontPxToRem(11),
  color: theme.palette.text.information,
})) as typeof Typography;

export const MetaRow = styled(Box)({
  marginTop: pxToRem(10),
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: pxToRem(8),
  fontSize: fontPxToRem(11),
}) as typeof Box;

// eslint-disable-next-line no-restricted-syntax -- generic styled element required for typed props
export const Chip = styled("span", {
  shouldForwardProp: (p) => p !== "tone",
})<{ tone: "branch" | "clean" | "dirty" | "ahead" | "behind" | "remote" }>(({ theme, tone }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: pxToRem(4),
  fontFamily: tone === "branch" ? MONO_STACK : "inherit",
  fontSize: tone === "branch" ? fontPxToRem(11.5) : fontPxToRem(11),
  padding: pxToRems(2, 8),
  borderRadius: 8,
  fontWeight: 500,
  textTransform: "none",
  letterSpacing: "normal",
  color:
    tone === "clean"
      ? theme.palette.success.main
      : tone === "dirty"
        ? theme.palette.warning.main
        : tone === "ahead"
          ? theme.palette.success.main
          : tone === "behind"
            ? theme.palette.warning.main
            : tone === "remote"
              ? theme.palette.text.information
              : theme.palette.text.primary,
  backgroundColor:
    tone === "clean" || tone === "ahead"
      ? `color-mix(in srgb, ${theme.palette.success.main} 12%, transparent)`
      : tone === "dirty" || tone === "behind"
        ? `color-mix(in srgb, ${theme.palette.warning.main} 14%, transparent)`
        : theme.palette.surface.interface.backElevation,
}));

export const HeaderActions = styled(Box)({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: pxToRem(6),
  // Don't shrink — at narrow widths (e.g. macOS min 1100) we'd rather have
  // the whole cluster wrap to its own row under the title than squeeze the
  // title text. Header has `flexWrap: wrap` so this wraps cleanly.
  flexShrink: 0,
  // When the cluster wraps to its own row, align it right to mirror the
  // desktop inline layout.
  marginLeft: "auto",
}) as typeof Box;

// eslint-disable-next-line no-restricted-syntax -- native <button> element required for accessibility
export const PrimaryBtn = styled("button")(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: pxToRem(6),
  minHeight: pxToRem(32),
  padding: pxToRems(0, 12),
  borderRadius: 8,
  border: `1px solid ${theme.palette.text.primary}`,
  background: theme.palette.text.primary,
  color: theme.palette.background.paper,
  fontFamily: "inherit",
  fontSize: fontPxToRem(12.5),
  fontWeight: 600,
  cursor: "pointer",
  "&:hover": { opacity: 0.92 },
  "&:disabled": { opacity: 0.55, cursor: "not-allowed" },
  "&:focus-visible": {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2,
  },
}));

// eslint-disable-next-line no-restricted-syntax -- native <button> element required for accessibility
export const SecondaryBtn = styled("button")(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: pxToRem(6),
  minHeight: pxToRem(32),
  padding: pxToRems(0, 10),
  borderRadius: 8,
  border: `1px solid ${theme.palette.divider}`,
  background: theme.palette.background.paper,
  color: theme.palette.text.primary,
  fontFamily: "inherit",
  fontSize: fontPxToRem(12),
  fontWeight: 500,
  cursor: "pointer",
  "&:hover": { backgroundColor: theme.palette.surface.interface.active },
  "&:disabled": { opacity: 0.55, cursor: "not-allowed" },
  "&:focus-visible": {
    outline: `2px solid ${theme.palette.primary.main}`,
    outlineOffset: 2,
  },
}));

export const IconOnlyBtn = styled(SecondaryBtn)({
  width: pxToRem(32),
  padding: 0,
  justifyContent: "center",
});

// Paired two-up grid. Both columns are equal width (`minmax(0, 1fr)` — the `0`
// min lets a column shrink instead of overflowing its content) and every card
// in a row is stretched to equal height (grid default `align-items: stretch`).
// Cards are ordered so similar-height siblings pair up; the per-card content
// fills the stretched height (see `CardSlot`), so equal heights read as
// intentional rather than leaving a void.
export const CardGrid = styled(Box)({
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: pxToRem(12),
}) as typeof Box;

// One grid cell. It's a `motion.div` so reflow/resize (column reordering, the
// card set changing when a provider connects) animates smoothly via the shared
// spring. `display: flex` + `& > * { flex: 1 }` forces whatever card primitive
// it wraps (the local `Card` or a `GeneralCard`-based CiCard/DeploymentsCard)
// to fill the full cell height — that's what makes the heights equal without
// touching each card component. `full` spans the whole row for a lone last card.
// Explicitly typed: motion >= 15 routes `MotionProps` through an internal
// module that declaration emit cannot name (TS4023) without the annotation.
export const CardSlot: ComponentType<HTMLMotionProps<"div"> & { full?: boolean }> = styled(
  motion.div,
  {
    shouldForwardProp: (p) => p !== "full",
  },
)<{ full?: boolean }>(({ full }) => ({
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  ...(full ? { gridColumn: "1 / -1" } : null),
  "& > *": {
    flex: 1,
    minWidth: 0,
  },
}));

export const Card = styled(Box)(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: 8,
  backgroundColor: theme.palette.background.paper,
  padding: pxToRem(16),
  display: "flex",
  flexDirection: "column",
  gap: pxToRem(8),
})) as typeof Box;

export const CardHead = styled(Box)({
  display: "flex",
  alignItems: "baseline",
  justifyContent: "space-between",
  gap: pxToRem(8),
}) as typeof Box;

export const CardTitle = styled(Typography)(({ theme }) => ({
  fontSize: fontPxToRem(13),
  fontWeight: 700,
  color: theme.palette.text.primary,
})) as typeof Typography;

export const CardMeta = styled(Typography)(({ theme }) => ({
  fontSize: fontPxToRem(11),
  color: theme.palette.text.information,
})) as typeof Typography;

export const CommitsList = styled(Box)({
  display: "flex",
  flexDirection: "column",
  gap: pxToRem(10),
  // Fill the stretched card height (equal-height rows) and scroll internally.
  flex: 1,
  minHeight: 0,
  maxHeight: pxToRem(320),
  overflowY: "auto",
}) as typeof Box;

export const CommitRow = styled(Box)({
  display: "flex",
  alignItems: "flex-start",
  gap: pxToRem(10),
}) as typeof Box;

export const CommitMain = styled(Box)({
  flex: 1,
  minWidth: 0,
}) as typeof Box;

export const CommitMessage = styled(Typography)(({ theme }) => ({
  fontSize: fontPxToRem(12.5),
  fontWeight: 500,
  color: theme.palette.text.primary,
})) as typeof Typography;

export const CommitMeta = styled(Typography)(({ theme }) => ({
  fontSize: fontPxToRem(10.5),
  color: theme.palette.text.information,
})) as typeof Typography;

export const PrRowSlot = styled(Box)({
  cursor: "pointer",
}) as typeof Box;

export const WorkingCopyScroll = styled(Box)({
  // Mirrors PrScroller: the Working-tree card can hold many files and would
  // blow the page height to thousands of pixels without an internal cap.
  flex: 1,
  minHeight: 0,
  maxHeight: pxToRem(480),
  overflowY: "auto",
  // Sub-sections inside WorkingCopyPanel use `overflow: hidden`, so the
  // scroll lives here at the panel boundary.
}) as typeof Box;

export const CleanState = styled(Box)({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  // Fill the stretched card so the celebrating mascot centres instead of
  // hugging the top with a void beneath.
  flex: 1,
  gap: pxToRem(4),
  padding: pxToRems(16, 0, 8),
}) as typeof Box;

export const CleanStateText = styled(Typography)(({ theme }) => ({
  marginTop: pxToRem(8),
  fontSize: fontPxToRem(14),
  fontWeight: 600,
  color: theme.palette.text.primary,
})) as typeof Typography;

export const CleanStateSub = styled(Typography)(({ theme }) => ({
  fontSize: fontPxToRem(12),
  color: theme.palette.text.information,
})) as typeof Typography;

export const MissingRoot = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4),
})) as typeof Box;

export const RemoteUrlText = styled(Box)(({ theme }) => ({
  fontFamily: MONO_STACK,
  fontSize: fontPxToRem(11),
  color: theme.palette.text.secondary,
})) as typeof Box;

export const PrScroller = styled(Box)({
  // Fills the stretched card height (equal-height rows) and scrolls internally;
  // the maxHeight is the hard ceiling so a long PR list can't bloat the page.
  flex: 1,
  minHeight: 0,
  maxHeight: pxToRem(480),
  overflowY: "auto",
}) as typeof Box;

export const CommitSha = styled(Box)({
  fontFamily: MONO_STACK,
}) as typeof Box;
