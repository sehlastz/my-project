// Central site configuration — edit these values with your real details.
export const site = {
  name: "Shahla Academy",
  // Phone in international format without "+" for the wa.me link.
  whatsappNumber: "994509927739",
  whatsappMessageAz: "Salam! İngilis dili kursları haqqında məlumat almaq istəyirəm.",
  whatsappMessageRu: "Здравствуйте! Хочу узнать о курсах английского языка.",
  email: "academyshahla@gmail.com",
  phoneDisplay: "+994 50 992 77 39",
  social: {
    // Instagram handle is a best guess — update if different.
    instagram: "https://www.instagram.com/shahla_academy/",
    tiktok: "https://www.tiktok.com/@shahla_academy",
    youtube: "", // no YouTube channel
  },
};

export function whatsappLink(message: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
