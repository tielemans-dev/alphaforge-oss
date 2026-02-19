---
description: Add a new page/route to the web app using TanStack Router
allowed-tools: Read, Write, Edit, Glob, Grep
argument-hint: [routePath]
---

Add a new page at route path "$ARGUMENTS" to the web app.

## Steps

1. Determine the file path from the route. TanStack Router uses file-based routing:
   - `/about` -> `apps/web/src/routes/about.tsx`
   - `/settings/profile` -> `apps/web/src/routes/settings/profile.tsx`
   - `/posts/$id` -> `apps/web/src/routes/posts/$id.tsx`

2. Read `apps/web/src/routes/index.tsx` and a couple of existing route files as reference for the project's page patterns.

3. Create the route file following this pattern:

```tsx
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("$ARGUMENTS")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-2">
      <h1>Page Title</h1>
    </div>
  );
}
```

4. If the page requires authentication, add a `beforeLoad` guard:

```tsx
import { createFileRoute, redirect } from "@tanstack/react-router";
import { getUser } from "@/functions/get-user";

export const Route = createFileRoute("$ARGUMENTS")({
  component: RouteComponent,
  beforeLoad: async () => {
    try {
      const session = await getUser();
      return { session };
    } catch {
      return { session: null };
    }
  },
  loader: async ({ context }) => {
    if (!context.session) {
      throw redirect({ to: "/login" });
    }
  },
});
```

5. If the page needs tRPC data, use the `useTRPC` hook:

```tsx
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";

function RouteComponent() {
  const trpc = useTRPC();
  const data = useQuery(trpc.routeName.queryOptions());
}
```

6. The route tree (`routeTree.gen.ts`) regenerates automatically -- do not edit it manually.

7. Use shadcn/ui components from `@/components/ui/` and Tailwind CSS for styling.
