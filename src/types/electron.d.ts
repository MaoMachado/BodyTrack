export {};

declare global {
  interface Window {
    electronAPI: {
      selectPhoto: () => Promise<string | null>;
      createUser: (
        userData: unknown,
        metricsData: unknown,
      ) => Promise<{ success: boolean; userId: number }>;
      getUser: (userId: number) => Promise<any>;
      getAllUsers: () => Promise<any[]>;
      getRecords: (userId: number) => Promise<any[]>;
      addRecord: (
        userId: Number,
        metricsData: unknown,
      ) => Promise<{ success: boolean }>;
    };
  }
}
