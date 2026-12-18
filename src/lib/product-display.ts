
export type ProductRecord = {
  name: string;
  product: string;
  serialNo: string;
  mfgDate: string | Date | null;
  expDate: string | Date | null;
  image?: string | null;
};

export function formatDate(
  value: string | Date | null | undefined,
): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
