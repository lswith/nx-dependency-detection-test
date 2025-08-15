# NX Dependency Detection Test Repository

This repository demonstrates how NX detects (and doesn't detect) dependencies between projects in a monorepo.

## TL;DR

**Just having `project.json` files is NOT enough for NX dependency detection.**

- ✅ NX will identify your projects
- ❌ NX won't automatically detect dependencies between them
- ❌ `nx affected` won't work properly without explicit configuration

## Key Findings

### 1. Project Identification ≠ Dependency Detection

NX identifies projects by finding:
- `project.json` files
- `package.json` files

But this only makes them **exist** as projects. It doesn't tell NX how they **relate** to each other.

### 2. What DOESN'T Create NX Dependencies

We tested and confirmed these do NOT create dependencies in NX's graph:

#### ❌ TypeScript Imports Alone
```typescript
import { AuthModule } from "my-service-auth";  // Doesn't create NX dependency
import { AuthModule } from "../libs/auth/src"; // Doesn't create NX dependency
```

#### ❌ TypeScript Project References
```json
// tsconfig.json
{
  "references": [
    { "path": "./libs/auth" }  // Doesn't create NX dependency
  ]
}
```

#### ❌ TypeScript Path Mappings
```json
// tsconfig.base.json
{
  "paths": {
    "my-service-auth": ["packages/my-service/libs/auth/src/index.ts"]
  }
}
```

### 3. What DOES Create NX Dependencies

#### ✅ Option 1: Package.json Dependencies
```json
// packages/my-service/package.json
{
  "dependencies": {
    "my-service-auth": "*"  // Creates NX dependency if auth has package.json
  }
}
```

#### ✅ Option 2: Implicit Dependencies
```json
// packages/my-service/project.json
{
  "implicitDependencies": ["my-service-auth", "my-service-database"]
}
```

#### ✅ Option 3: Standard Workspace Libraries
If you follow NX's standard pattern with libraries at the workspace root and use `@org/lib` naming, dependencies are detected automatically.

## Test Structure

```
packages/
├── my-service/
│   ├── project.json           # Main service project
│   ├── src/
│   │   └── index.ts          # Imports from internal libs
│   └── libs/
│       ├── auth/
│       │   ├── project.json  # Internal library project
│       │   └── src/
│       └── database/
│           ├── project.json  # Internal library project
│           └── src/
```

## The Reality Check

**For breaking up a monolithic service while keeping files in place:**

1. **TypeScript-only approach** = Code organization but no NX benefits
2. **You need explicit configuration** = Choose between:
   - `implicitDependencies` (manual but simple)
   - `package.json` dependencies (more standard but requires package files)
   - Move to standard library structure (most NX-native but requires restructuring)

## Why This Matters

Without proper dependency detection:
- `nx affected` doesn't work correctly
- Build caching misses dependencies
- Task orchestration fails
- CI/CD optimizations don't work

## Testing It Yourself

```bash
# Show all projects (this works with just project.json)
npx nx show projects

# Check dependency graph (this needs explicit configuration)
npx nx graph

# Test affected (won't work properly without dependencies)
echo "// change" >> packages/my-service/libs/auth/src/index.ts
npx nx show projects --affected
# Without dependencies: Only shows auth module
# With dependencies: Shows auth AND my-service
```

## Common Misconception

> "Just add project.json and tsconfig.json files to break up a monolith"

This is only partially true:
- ✅ Creates separate projects
- ✅ Enables TypeScript project references
- ❌ Doesn't create NX dependency graph
- ❌ Doesn't enable `nx affected`

## The Two Separate Systems

| TypeScript World | NX World |
|-----------------|----------|
| tsconfig.json | project.json |
| `"references": [...]` | `"implicitDependencies": [...]` |
| Path mappings | Package.json dependencies |
| `tsc --build` | `nx affected` |
| Compile-time boundaries | Build orchestration |

These systems don't talk to each other. You need to configure both.

## Conclusion

NX's dependency detection is not automatic for non-standard project structures. If you're breaking up a monolith into internal libraries, you must explicitly tell NX about the relationships between projects.

The easiest solution for most cases: Add `implicitDependencies` to your project.json files. It's manual, but it's explicit and works reliably.

---

*This test repository was created to clarify NX's dependency detection behavior, which is often misunderstood in the documentation.*
