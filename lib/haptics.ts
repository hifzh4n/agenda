export const haptics = {
  vibrate: (pattern: number | number[] = 50) => {
    if (typeof window !== "undefined" && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  },
  success: () => {
    if (typeof window !== "undefined" && navigator.vibrate) {
      navigator.vibrate([30, 50, 30]);
    }
  },
  error: () => {
    if (typeof window !== "undefined" && navigator.vibrate) {
      navigator.vibrate([50, 50, 50, 50, 50]);
    }
  }
};
