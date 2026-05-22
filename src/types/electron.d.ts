export { };

declare global {
  interface Window {
    electronAPI: {
      selectPhoto: () => Promise<string | null>;
      createUser: (
        userData: unknown,
        metricsData: unknown,
      ) => Promise<{ success: boolean; userId: number }>;
      getUser: (userId: number) => Promise<any>;
      getAllUser: () => Promise<any[]>;
      getRecords: (userId: number) => Promise<any[]>;
      addRecord: (
        userId: Number,
        metricsData: unknown,
      ) => Promise<{ success: boolean }>;
      checkReminder: (
        userId: number,
      ) => Promise<{ necesita: boolean; dias: number }>;
      sendNotification: (titulo: string, mensaje: string) => Promise<void>;

      backupDb: (savePath: string) => Promise<{ success: boolean }>;
      selectSavePath: () => Promise<string | null>;

      updateUser: (userId: number, userData: unknown) => Promise<{ success: boolean }>

      deleteUser: (userId: number) => Promise<{ success: boolean }>

      showContextMenu: (userId: number) => Promise<void>
      onConfirmDelete: (callback: (userId: number) => void) => void

      generateMealPlan: (userId: number, recordId: number) => Promise<{ access: boolean; plan: any }>
      getMealPlan: (userId: number) => Promise<{ plan: any; objetivo: string; created_at: string } | null>
    };
  }
}
