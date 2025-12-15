import migrations from "@/drizzle/migrations";
import { drizzle } from "drizzle-orm/expo-sqlite";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { Stack } from "expo-router";
import { openDatabaseSync, SQLiteProvider } from "expo-sqlite";
import { Suspense } from "react";
import { ActivityIndicator } from "react-native";

export default function RootLayout() {
  const expoDb = openDatabaseSync("appdb");

  const db = drizzle(expoDb);

  useMigrations(db, migrations);
  return (
    <Suspense fallback={<ActivityIndicator size="large" />}>
      <SQLiteProvider
        databaseName="appdb"
        options={{ enableChangeListener: true }}
        useSuspense
      >
        <Stack />;
      </SQLiteProvider>
    </Suspense>
  );
}
