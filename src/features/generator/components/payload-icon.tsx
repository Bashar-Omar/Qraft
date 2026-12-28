import {
  Link2,
  Wifi,
  Mail,
  Phone,
  MessageSquare,
  Type,
  ContactRound,
  MessageCircle,
  CalendarDays,
  MapPin,
  Smartphone,
  AtSign,
  Braces,
  type LucideIcon,
} from "lucide-react";
import type { PayloadId } from "@/core/payload/payload";
const icons: Record<PayloadId, LucideIcon> = {
  url: Link2,
  wifi: Wifi,
  email: Mail,
  phone: Phone,
  sms: MessageSquare,
  text: Type,
  vcard: ContactRound,
  whatsapp: MessageCircle,
  event: CalendarDays,
  location: MapPin,
  app: Smartphone,
  social: AtSign,
  raw: Braces,
};
export function PayloadIcon({ id }: { id: PayloadId }) {
  const Icon = icons[id];
  return <Icon aria-hidden size={18} strokeWidth={1.75} />;
}
