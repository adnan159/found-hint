/** A service's price in its currency, or "" when it has none. */
export function priceText(item) {
  if (item.price === "" || item.price === null || item.price === undefined) {
    return "";
  }

  const amount = Number(item.price);

  if (Number.isNaN(amount)) {
    return String(item.price);
  }

  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: item.currency || "USD",
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount);
  } catch {
    return `${item.currency} ${amount}`.trim();
  }
}
