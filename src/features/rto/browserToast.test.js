import { expect, test } from "bun:test";

test("notification module imports safely with the minimal prerender document", async () => {
  const original = globalThis.document;
  globalThis.document = { addEventListener() {}, removeEventListener() {}, cookie: "", referrer: "" };
  try {
    const { toast } = await import("./browserToast");
    expect(typeof toast.success).toBe("function");
    expect(typeof toast.error).toBe("function");
    expect(globalThis.document.getElementsByTagName).toBeUndefined();
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
});