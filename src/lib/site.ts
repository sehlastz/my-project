// Central site configuration — edit these values with your real details.
export const site = {
  name: "Shahla Academy",
  // Phone in international format without "+" for the wa.me link.
  whatsappNumber: "994500000000",
  whatsappMessageAz: "Salam! İngilis dili kursları haqqında məlumat almaq istəyirəm.",
  whatsappMessageRu: "Здравствуйте! Хочу узнать о курсах английского языка.",
  email: "info@shahlacademy.az",
  phoneDisplay: "+994 50 000 00 00",
  social: {
    instagram: "https://instagram.com/",
    tiktok: "https://tiktok.com/",
    youtube: "https://youtube.com/",
  },
};

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
