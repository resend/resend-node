const PATH_SAFE_ESCAPES = /%(?:24|26|2B|2C|3A|3B|3D|40)/gi;

export function pathEscape(segment: string): string {
  return encodeURIComponent(segment).replace(PATH_SAFE_ESCAPES, (sequence) =>
    decodeURIComponent(sequence),
  );
}
