// Test 1: Import using project name exactly
import { AuthModule as Auth1 } from "my-service-auth";

// Test 2: Import using relative path
import { AuthModule as Auth2 } from "../libs/auth/src";

// Test 3: Import using relative path to index
import { AuthModule as Auth3 } from "../libs/auth/src/index";

console.log(Auth1, Auth2, Auth3);