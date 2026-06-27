import { FirebaseError } from "firebase/app";

export function getFirebaseErrorMessage(error: unknown, fallback: string) {
  if (error instanceof FirebaseError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
