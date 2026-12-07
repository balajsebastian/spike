import type { LucideIcon } from "lucide-react-native";
import { ICON_SIZE, ICON_STROKE } from "./styles";

interface Props {
  icon: LucideIcon;
  color: string;
}

/** A plain line icon in the muted text color: the icons mark rows, they don't decorate them. */
export function RowIcon({ icon: Icon, color }: Props) {
  return <Icon size={ICON_SIZE} color={color} strokeWidth={ICON_STROKE} />;
}
