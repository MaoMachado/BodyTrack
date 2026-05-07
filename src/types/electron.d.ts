export {};

declare global {
  interface Window {
    electronAPI: {
      selectPhoto: () => Promise<string | null>;
      createUser: (
        userData: unknown,
        metricsData: unknown,
      ) => Promise<{ success: boolean; userId: number }>;
    };
  }
}
