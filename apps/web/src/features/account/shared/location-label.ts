export function getSelectedLocationName(
  id: string,
  locations: readonly { _id: string; name: string }[] | undefined,
): string | undefined {
  return locations?.find((location) => location._id === id)?.name;
}
