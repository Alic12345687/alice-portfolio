export function formatEducationPeriod(period: string, isLao: boolean): string {
  if (!isLao) return period;

  return period
    .replace(/\bSeptember\b/g, "ກັນຍາ")
    .replace(/\bPresent\b/g, "ປັດຈຸບັນ")
    .replace(/\s-\s/g, " – ");
}
