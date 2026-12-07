---
name: plan
description: Restate requirements, assess risks, and create a step-by-step implementation plan. WAIT for user confirmation before touching any code.
argument-hint: "[--grill] [feature description | path/to/file.md]"
disable-model-invocation: true
model: opus
---

# Plan

Create an implementation plan before writing any code. Reason, phase and write the plan inline; hand only the codebase search in step 2 to a subagent.

## Steps

1. **Restate the requirements** in clear terms. If the input is empty, ask what should be planned.
   - **Settle open decisions with `grill`.** Invoke the `grill` skill first when the arguments include `--grill`, or when the request leaves decisions open that would change the plan (scope, states, data source, which component to reuse). Plan from the decisions it settles.
2. **Ground the plan in the codebase.** Find the existing patterns the work should mirror and cite them as `path:line`: naming, component structure, styling system and tokens, data access, error handling, tests. If nothing similar exists, say so. Do not invent a pattern.
   - **Delegate the search to the `Explore` agent with `model: "haiku"`** (breadth "medium"), so file sweeps run on the cheap model and stay out of this context. Name the model on the call: without it the agent inherits this skill's Opus. Give it the feature and the categories above, and ask for one line per finding: `path:line` and the pattern in a few words, no file contents. If a finding is too thin to plan from, read that one file yourself.
3. **Break the work into phases**, each with concrete, actionable steps and the files they touch.
4. **Name dependencies** between steps and any new packages.
5. **Assess risks** with likelihood and mitigation.
6. **Estimate complexity**: Low, Medium or High.
7. **Present the plan and stop.** Do not write code until the user confirms.

If the input is a markdown file, read it as the source of requirements.

## Output

```markdown
# Plan: {feature}

## Requirements
- ...

## Patterns to mirror
| Category | Source | Pattern |
|---|---|---|

## Phases
### Phase 1: {name}
- {step} — `path`

## Dependencies
- ...

## Risks
| Risk | Likelihood | Mitigation |
|---|---|---|

## Validation
{commands that prove it works: build, typecheck, tests, visual check}

## Complexity: {Low | Medium | High}

**Waiting for confirmation:** proceed, modify, or take a different approach?
```

The user can reply "modify: …", "different approach: …" or "skip phase N". Only an explicit yes starts the implementation.
