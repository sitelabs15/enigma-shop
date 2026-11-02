export const WHATSAPP_NUMBER = "522224979073";
export const WHATSAPP_DISPLAY = "222 497 9073";

export const whatsappUrl = (message?: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
