import { StyleSheet } from "react-native";
import { FONTS } from "@/shared/fonts";

export const ICON_SIZE = 18;
export const ICON_STROKE = 1.5;
export const ROW_PADDING = 16;
export const ICON_GAP = 12;

/** Shared styles for the grouped lists (settings, sound picker). Everything sits on a 4pt grid. */
export const listStyles = StyleSheet.create({
  section: {
    marginHorizontal: 16,
    marginTop: 24,
  },
  sectionHeader: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    lineHeight: 20,
    paddingHorizontal: ROW_PADDING,
    paddingBottom: 8,
  },
  sectionFooter: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
    paddingHorizontal: ROW_PADDING,
    paddingTop: 8,
  },
  card: {
    borderRadius: 16,
    borderCurve: "continuous",
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  // Starts under the labels, so the icons read as one column.
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: ROW_PADDING + ICON_SIZE + ICON_GAP,
  },
  separatorPlain: {
    height: StyleSheet.hairlineWidth,
    marginLeft: ROW_PADDING,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: ROW_PADDING,
    paddingRight: 12,
    paddingVertical: 8,
    minHeight: 52,
  },
  rowLeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: ICON_GAP,
    flexShrink: 1,
  },
  rowInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 1,
  },
  rowLabel: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 22,
    flexShrink: 1,
  },
  rowTrailing: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 12,
  },
  navTrailing: {
    gap: 4,
    flexShrink: 1,
  },
  navValue: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 20,
    flexShrink: 1,
  },
  segmented: {
    flexDirection: "row",
    gap: 2,
    padding: 2,
    borderRadius: 10,
    borderCurve: "continuous",
  },
  segmentedBtn: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  segmentedText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderCurve: "continuous",
  },
  stepperBtn: {
    width: 32,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  stepperBtnText: {
    fontFamily: FONTS.regular,
    fontSize: 18,
  },
  stepperValue: {
    fontFamily: FONTS.monoMedium,
    fontSize: 13,
    lineHeight: 16,
    minWidth: 72,
    textAlign: "center",
  },
});
