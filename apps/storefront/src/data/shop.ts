import settings from "./shop-settings.json"

const phoneDigits = settings.phoneDisplay.replace(/\D/g, "")
const query = encodeURIComponent(settings.address)

export const shop = {
  name: settings.name,
  phoneDisplay: settings.phoneDisplay,
  phoneTel: `tel:${phoneDigits}`,
  zalo: settings.zalo,
  facebook: "https://facebook.com/680377915153074",
  messenger: settings.messenger,
  email: settings.email,
  emailHref: `mailto:${settings.email}`,
  address: settings.address,
  hours: settings.hours,
  notice: "http://online.gov.vn/Home/WebDetails/137478",
  mapLink: `https://www.google.com/maps/search/?api=1&query=${query}`,
  mapEmbed: `https://maps.google.com/maps?q=${query}&hl=vi&z=16&output=embed`,
}
