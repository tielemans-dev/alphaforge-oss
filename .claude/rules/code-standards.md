# Code Standards

This project uses **Ultracite** (Biome-based) for linting and formatting.

## Core Principles

Write code that is **accessible, performant, type-safe, and maintainable**. Focus on clarity over brevity.

## TypeScript

- Use explicit types for function parameters and return values when they enhance clarity
- Prefer `unknown` over `any` when the type is genuinely unknown
- Use const assertions (`as const`) for immutable values
- Leverage type narrowing instead of type assertions

## Async Code

- Always `await` promises in async functions
- Use `async/await` over promise chains
- Handle errors with try-catch or Effect error types

## React & JSX

- Use function components
- Call hooks at top level only, never conditionally
- Specify all dependencies in hook arrays correctly
- Use semantic HTML and ARIA attributes for accessibility

## Error Handling

- Throw `Error` objects with descriptive messages
- Prefer early returns over nested conditionals
- Use Effect-TS typed errors for domain operations

## Code Organization

- Keep functions focused and small
- Extract complex conditions into well-named boolean variables
- Use early returns to reduce nesting
