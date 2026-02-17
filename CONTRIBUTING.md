# Contributing to VeraldLabs Backend

Thank you for your interest in contributing! This document provides guidelines for contributing to the VeraldLabs backend platform.

## Code Style

We follow a consistent code style for maintainability:

### TypeScript
- Use TypeScript strict mode
- Prefer `const` over `let` when possible
- Use arrow functions for callbacks
- Avoid `any` type - use `unknown` or proper types
- Use meaningful variable and function names
- Add JSDoc comments for public APIs

### NestJS Patterns
- Use modules for feature organization
- Keep services stateless when possible
- Use DTOs for validation
- Implement guards for authorization
- Use interceptors for cross-cutting concerns

Example:
```typescript
// ✅ Good
@Injectable()
export class UsersService {
  async findById(id: string): Promise<UserDto> {
    return await prisma.user.findUnique({ where: { id } });
  }
}

// ❌ Bad
@Injectable()
export class UsersService {
  getUser(id) {  // No types
    return prisma.user.findUnique({ where: { id } });
  }
}
```

## Git Workflow

### Branch Naming
- `feature/` - New features
- `fix/` - Bug fixes
- `refactor/` - Code refactoring
- `docs/` - Documentation updates
- `test/` - Test updates

Examples:
```bash
feature/add-oauth-login
fix/validate-email-format
refactor/optimize-database-queries
docs/update-api-documentation
test/fix-auth-tests
```

### Commit Messages

Follow conventional commits format:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

Examples:
```bash
# Feature
git commit -m "feat(auth): add OAuth2 Google login"

# Bug fix
git commit -m "fix(auth): resolve token expiration issue"

# Documentation
git commit -m "docs(readme): update deployment instructions"

# Breaking change
git commit -m "feat(api)!: remove deprecated /users endpoint

BREAKING CHANGE: Use /users/me instead"
```

## Development Workflow

1. **Fork & Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Changes**
   - Follow code style guidelines
   - Add tests for new functionality
   - Update documentation

3. **Test Locally**
   ```bash
   npm run test
   npm run lint
   npm run build
   ```

4. **Submit PR**
   - Describe changes
   - Reference related issues
   - Ensure CI passes

## Testing

### Unit Tests
```typescript
describe('UsersService', () => {
  it('should find user by ID', async () => {
    const user = await usersService.findById('user-123');
    expect(user).toBeDefined();
    expect(user.email).toBe('test@example.com');
  });
});
```

### Integration Tests
```typescript
describe('AuthController (e2e)', () => {
  it('should register new user', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'test@example.com', password: 'SecurePass123!' })
      .expect(201);
  });
});
```

## Adding New Features

### 1. Create Module
```bash
nest g module feature-name
nest g controller feature-name
nest g service feature-name
```

### 2. Define DTOs
```typescript
export class CreateFeatureDto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsOptional()
  description?: string;
}
```

### 3. Implement Service
```typescript
@Injectable()
export class FeatureService {
  async create(dto: CreateFeatureDto) {
    // Business logic here
  }
}
```

### 4. Add Tests
```typescript
describe('FeatureService', () => {
  it('should create feature', async () => {
    const result = await service.create({ name: 'test' });
    expect(result).toBeDefined();
  });
});
```

## Documentation

- Update README.md for user-facing changes
- Add JSDoc comments for public APIs
- Update API documentation in Swagger
- Document breaking changes

## Questions?

Join our community:
- GitHub: https://github.com/veraldlabs/backend/discussions
- Email: dev@veraldlabs.co.uk

Thank you for contributing! 🎉
