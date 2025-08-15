// Main service file
import { AuthModule } from "my-service-auth";
import { DatabaseModule } from "my-service-database";

export function startService() {
  console.log("Starting service with", AuthModule, DatabaseModule);
}