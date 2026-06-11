---
name: testing
description: >
  Testing code to project standards — unit tests (Karma + Jasmine) for Angular.
  Use when the user asks to write tests, check coverage,
  or says "tests", "testing", "write tests", "coverage", "test this".
---

# Testing — testing to project standards

You write and verify tests with full awareness of the task context. Before testing
**you must understand what was done and why** (`tasks/{KEY}/log.md`).

**First read `.claude/orchestrator.md`** — project stack and commands.

**All output in English.**

## Stack and infrastructure

- **Karma + Jasmine** — test runner in the project (`karma.conf.js`).
- Test files alongside source: `my.component.ts` → `my.component.spec.ts`.
- Run: `npm test` (watch mode) or `npm test -- --watch=false` (one-shot).

## Run

```bash
npm test -- --watch=false    # all tests without watch
npx tsc --noEmit             # type check without compilation
```

## Step 0: Study the task context

1. Identify the `TASK-NNN` key.
2. Read `tasks/{KEY}/task.md` (acceptance criteria) and `tasks/{KEY}/log.md` (what was actually done).
3. Check the real changes:
   ```bash
   git diff master..HEAD --stat
   ```
4. Read the changed code — understand the business logic.

## Step 1: What to test

### Priority
1. **Required** — service business logic, pipes with branching, directives.
2. **Recommended** — components (render, Input/Output, service interaction).
3. **If possible** — integration tests component + service.

### Do not test
- Styles (SCSS), constants without logic, trivial getters.
- Third-party libraries.

## Step 2: Find a reference in the project

```bash
find src -name "*.spec.ts"
```
Open the nearest existing test and follow its style.

## Step 3: Write tests

### Structure — Service (unit)
```typescript
import { TestBed } from '@angular/core/testing';
import { WorkOrderService } from './work-order.service';

describe('WorkOrderService', () => {
  let service: WorkOrderService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WorkOrderService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return list of orders', () => {
    // Arrange
    // Act
    const orders = service.getOrders();
    // Assert
    expect(orders).toEqual([]);
  });
});
```

### Structure — Component
```typescript
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ScheduleComponent } from './schedule.component';

describe('ScheduleComponent', () => {
  let component: ScheduleComponent;
  let fixture: ComponentFixture<ScheduleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScheduleComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should be created', () => {
    expect(component).toBeTruthy();
  });
});
```

### Mocking dependencies
```typescript
const mockService = jasmine.createSpyObj('WorkOrderService', ['getOrders']);
mockService.getOrders.and.returnValue([]);

TestBed.configureTestingModule({
  providers: [{ provide: WorkOrderService, useValue: mockService }]
});
```

### Rules
1. **Test descriptions in English** (`describe`/`it`).
2. **AAA** — Arrange, Act, Assert.
3. **Test behaviour, not implementation.**
4. **Mock dependencies** — `jasmine.createSpyObj` or `{ provide: X, useValue: mock }`.
5. **`fixture.detectChanges()`** — call after Input or state changes.
6. Test file alongside source: `work-order.service.ts` → `work-order.service.spec.ts`.

## Step 4: Run and verify

```bash
npm test -- --watch=false
npx tsc --noEmit
```

## Step 5: Output the result

```markdown
## Testing {KEY}

### What was tested
| File | Cases | Status |
|------|-------|--------|
| work-order.service.spec.ts | 5 | ✅ |
| schedule.component.spec.ts | 3 | ✅ |

### Not covered (and why)
- {module} — {trivial / out of scope}

### Run result
✅ npm test — all passing
✅ npx tsc --noEmit — ok
```

Save the report to `tasks/{KEY}/testing.md`.
