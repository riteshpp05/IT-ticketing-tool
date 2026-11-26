export function track() {
  return {
    capture: (_payload?: Record<string, any>) => {},
    shutdownAsync: async () => {},
  };
}

