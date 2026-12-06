/** The `version` of a parsed package.json; throws naming `source` when it is missing or not a non-empty string. */
export const packageVersionFrom = (json: unknown, source: string): string => {
  if (typeof json !== "object" || json === null || Array.isArray(json)) {
    throw new Error(`${source} is not a JSON object`);
  }
  const version: unknown = Object.entries(json).find(([key]) => key === "version")?.[1];
  if (typeof version !== "string" || version.trim() === "") {
    throw new Error(`${source} has no version string`);
  }
  return version;
};
