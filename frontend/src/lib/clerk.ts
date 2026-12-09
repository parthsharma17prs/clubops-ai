/// <reference types="vite/client" />

export const CLERK_PUBLISHABLE_KEY: string =
  (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string) ||
  (import.meta.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY as string) ||
  '';

export const GOOGLE_CLIENT_ID: string =
  (import.meta.env.VITE_GOOGLE_CLIENT_ID as string) ||
  (import.meta.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID as string) ||
  '';

export function isValidClerkPublishableKey(key: string): boolean {
  if (!key || key === 'pk_test_demo_clerk_key_for_testing_only') return false;
  if (!key.startsWith('pk_test_') && !key.startsWith('pk_live_')) return false;
  try {
    const encoded = key.replace(/^pk_(test|live)_/, '');
    const decoded = atob(encoded);
    return decoded.includes('.') && decoded.endsWith('$');
  } catch {
    return false;
  }
}

export const IS_CLERK_ENABLED = isValidClerkPublishableKey(CLERK_PUBLISHABLE_KEY);
