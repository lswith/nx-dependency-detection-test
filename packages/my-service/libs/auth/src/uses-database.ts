import { DatabaseModule } from "../../database/src";

export function connectWithAuth() {
  DatabaseModule.connect();
  console.log("Connected with auth");
}