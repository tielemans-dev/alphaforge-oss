---
paths:
  - "apps/web/**"
---

# Frontend (TanStack Start)

## File-Based Routing

- Create pages in `apps/web/src/routes/`
- Use `createFileRoute` from TanStack Router
- `routeTree.gen.ts` regenerates automatically -- never edit it directly
- Dynamic routes use `$param` syntax (e.g., `posts/$id.tsx`)

## Auth Guards

```typescript
import { createFileRoute, redirect } from "@tanstack/react-router";
import { getUser } from "@/functions/get-user";

export const Route = createFileRoute("/protected")({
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

## tRPC Data Fetching

```typescript
import { useQuery } from "@tanstack/react-query";
import { useTRPC } from "@/utils/trpc";

function RouteComponent() {
  const trpc = useTRPC();
  const data = useQuery(trpc.routeName.queryOptions());
}
```

## Analytics (PostHog)

```typescript
import { identifyUser, captureEvent, capturePageview } from "@/lib/posthog";

identifyUser(userId, { email, name });
captureEvent("button_clicked", { buttonId: "cta" });
capturePageview(window.location.href);
```

## Error Tracking (Sentry)

```typescript
import { setUser, captureException, captureMessage } from "@/lib/sentry";

setUser({ id: userId, email, name });
captureException(error);
captureMessage("Something happened", "warning");
```

## Styling

Use shadcn/ui components from `@/components/ui/` with Tailwind CSS.
