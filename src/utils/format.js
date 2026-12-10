export function formatDate(isoDate) {
  return isoDate.split("-").reverse().join("/");
}

export function today() {
  return new Date().toLocaleDateString("sv-SE");
}