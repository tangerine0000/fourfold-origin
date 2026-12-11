import { afterEach, describe, expect, it } from "vitest";
import {
  clearStoredSessionToken,
  getStoredSessionToken,
  saveStoredSessionToken,
} from "../roomStorage";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, "window");

afterEach(() => {
  if (originalWindowDescriptor) {
    Object.defineProperty(globalThis, "window", originalWindowDescriptor);
  } else {
    delete (globalThis as { window?: unknown }).window;
  }
});

describe("roomStorage — Tab-Scoped Session Tokens", () => {
  it("stores and reads tokens strictly in sessionStorage and never leaks across tabs via localStorage", () => {
    const sessionStorage = createMemoryStorage();
    const localStorage = createMemoryStorage();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      writable: true,
      value: { sessionStorage, localStorage },
    });

    // Legacy localStorage token from another tab must NOT be read.
    localStorage.setItem("tu_linh_token_ABY6GT", "other-tab-token");
    expect(getStoredSessionToken("aby6gt")).toBeNull();

    // Saving a token writes strictly to sessionStorage.
    saveStoredSessionToken("aby6gt", "tab-token-1");
    expect(sessionStorage.getItem("tl_token_ABY6GT")).toBe("tab-token-1");
    expect(localStorage.getItem("tu_linh_token_ABY6GT")).toBe("other-tab-token");
    expect(getStoredSessionToken("ABY6GT")).toBe("tab-token-1");

    // Clearing removes both current sessionStorage and any legacy localStorage entry.
    clearStoredSessionToken("aby6gt");
    expect(getStoredSessionToken("ABY6GT")).toBeNull();
    expect(localStorage.getItem("tu_linh_token_ABY6GT")).toBeNull();
  });
});
