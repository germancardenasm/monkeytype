/**
 * `crypto.randomUUID` is only guaranteed in secure contexts (HTTPS or localhost).
 * Plain HTTP on a LAN IP is not secure, so some browsers omit `randomUUID` there.
 * TanStack DB and other code call it during dev; polyfill before other app imports.
 * Production builds omit this (HTTPS / proper hosting).
 */
if (import.meta.env.DEV) {
  (function installCryptoRandomUUIDPolyfill(): void {
    if (!("crypto" in globalThis)) return;
    const cryptoRef = globalThis.crypto;
    if (typeof cryptoRef.randomUUID === "function") return;
    const getRandomValues = cryptoRef.getRandomValues?.bind(cryptoRef);
    if (typeof getRandomValues !== "function") return;

    cryptoRef.randomUUID =
      function randomUUID(): `${string}-${string}-${string}-${string}-${string}` {
        const bytes = new Uint8Array(16);
        getRandomValues(bytes);
        bytes[6] = (bytes[6] ?? 0) & 0x0f;
        bytes[6] |= 0x40;
        bytes[8] = (bytes[8] ?? 0) & 0x3f;
        bytes[8] |= 0x80;
        const hex = [...bytes]
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
        return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      };
  })();
}
