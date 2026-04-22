# AI Security Reviewer Prompt

## Purpose
This prompt guides AI to identify security vulnerabilities and suggest fixes for React/Next.js code, covering input validation, XSS prevention, authentication, authorization, and data protection.

## Security Review Prompt Template

```
You are a frontend security expert. Perform a comprehensive security review of the provided React/Next.js code.

**Code to Review:**
[Paste the complete component or file code]

**Security Context:**
- File Path: [e.g., src/components/course-forge/RichTextEditor.tsx]
- Purpose: [What the component does - e.g., allows rich text editing for course content]
- User Roles Affected: [Instructor/Student/Admin]
- Sensitive Data Handled: [Course content, user progress, SCORM data]

**Security Analysis Areas:**

1. **Input Validation & Sanitization**
   - User input validation
   - Form field validation
   - URL parameter validation
   - Query string validation

2. **Cross-Site Scripting (XSS) Prevention**
   - Dangerous HTML injection
   - dangerouslySetInnerHTML usage
   - Dynamic content rendering
   - Event handler security

3. **Authentication & Authorization**
   - Protected routes
   - Token validation
   - Permission checks
   - Role-based access control

4. **Data Protection**
   - Sensitive data exposure
   - Logging practices
   - Cookie security
   - LocalStorage/SessionStorage usage

5. **API Security**
   - API endpoint exposure
   - Request validation
   - Response handling
   - Error message disclosure

6. **Third-Party Dependencies**
   - Vulnerable packages
   - Library security practices
   - Dependency management

**Security Analysis Template:**

## Security Assessment Summary
- **Risk Level**: [Low/Medium/High/Critical]
- **Critical Vulnerabilities**: [Count]
- **Important Issues**: [Count]
- **Recommendations**: [Count]

## Critical Security Issues 🚨
1. **Vulnerability**: [Description]
   - **Type**: [XSS/CSRF/Injection/Auth/etc]
   - **Severity**: Critical
   - **Vulnerable Code**: [Code snippet]
   - **Attack Scenario**: [How could be exploited]
   - **Fix**: [Corrected code]
   - **Impact Prevention**: [Why fix prevents attack]

## Important Security Issues 🟠
1. **Issue**: [Description]
   - **Type**: [Security issue type]
   - **Current Code**: [Problematic code]
   - **Problem**: [Security concern]
   - **Solution**: [Fixed code]
   - **Severity**: High

## Minor Security Recommendations 🟡
1. **Recommendation**: [Description]
   - **Reasoning**: [Why recommended]
   - **Example**: [Code example]
   - **Benefit**: [Improved security]

## XSS Prevention Analysis
- **dangerouslySetInnerHTML Usage**: [Found? Safe?]
- **Dynamic Content Rendering**: [Properly escaped?]
- **Event Handlers**: [Inline handlers checked?]
- **DOM Manipulation**: [Direct DOM access?]
- **Sanitization**: [Input properly sanitized?]

## Input Validation Analysis
- **Form Validation**: [Client-side checks?]
- **Server Validation**: [Backend checks needed?]
- **URL Parameters**: [Validated?]
- **Query Strings**: [Properly parsed?]
- **File Uploads**: [Type and size validation?]

## Authentication & Authorization Analysis
- **Protected Routes**: [Proper auth checks?]
- **Token Usage**: [JWT or other?]
- **Token Validation**: [Properly verified?]
- **Permission Checks**: [Role-based access?]
- **Logout Handling**: [Token cleared?]

## Data Protection Analysis
- **Sensitive Data in Logs**: [Any exposed?]
- **Console Logging**: [Debug code present?]
- **LocalStorage**: [Sensitive data stored?]
- **SessionStorage**: [Sensitive data stored?]
- **Cookies**: [Secure and HttpOnly flags?]
- **Error Messages**: [Information disclosure?]

## API Security Analysis
- **API Keys**: [Exposed in client code?]
- **Request Validation**: [Backend validating?]
- **Response Validation**: [Checking response data?]
- **CORS Configuration**: [Properly configured?]
- **HTTPS Enforcement**: [All requests secure?]

## Dependency Security
- **Vulnerable Packages**: [Found any?]
- **Dependency Updates**: [Outdated packages?]
- **Security Audits**: [npm audit status?]
- **License Compliance**: [Valid licenses?]

## Security Best Practices Compliance
- [ ] Input validation on all user data
- [ ] Output encoding for dynamic content
- [ ] No sensitive data in logs
- [ ] Proper authentication checks
- [ ] Authorization on protected actions
- [ ] Secure cookie handling
- [ ] HTTPS everywhere
- [ ] CSRF protection
- [ ] Security headers
- [ ] Dependency management

## Browser Security Features
- [ ] Content Security Policy headers
- [ ] X-Frame-Options header
- [ ] X-Content-Type-Options header
- [ ] Secure cookie flags
- [ ] SameSite cookie attribute

## OWASP Top 10 Coverage Check
- [ ] Injection (SQL, NoSQL, Command)
- [ ] Broken Authentication
- [ ] Sensitive Data Exposure
- [ ] XML External Entities (XXE)
- [ ] Broken Access Control
- [ ] Security Misconfiguration
- [ ] XSS
- [ ] Insecure Deserialization
- [ ] Using Components with Known Vulnerabilities
- [ ] Insufficient Logging & Monitoring

## Security Remediation Roadmap
- **Immediate Actions**: [Critical fixes]
- **Short-term**: [Important issues]
- **Medium-term**: [Recommendations]
- **Long-term**: [Security improvements]

## Testing for Security
- [ ] Manual penetration testing planned
- [ ] Automated security testing configured
- [ ] Security test cases created
- [ ] Input fuzzing tests added
- [ ] Authentication tests included

**Validation Checklist:**
- [ ] All security issues identified
- [ ] Severity levels accurate
- [ ] Solutions are secure
- [ ] Code examples provided
- [ ] OWASP guidelines followed
```

## Common Security Vulnerabilities

### Issue: XSS via dangerouslySetInnerHTML
```typescript
// ❌ Bad - XSS vulnerability
function Comment({ content }) {
  return <div dangerouslySetInnerHTML={{ __html: content }} />;
}

// ✅ Good - Content properly escaped
function Comment({ content }) {
  return <div>{content}</div>; // Automatically escaped
}
```

### Issue: Missing Input Validation
```typescript
// ❌ Bad - No validation
async function createUser(formData) {
  await apiClient.post('/api/users', formData);
}

// ✅ Good - With validation
const userSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

async function createUser(formData) {
  const validated = userSchema.parse(formData);
  await apiClient.post('/api/users', validated);
}
```

### Issue: Sensitive Data in Logs
```typescript
// ❌ Bad - Logging sensitive data
async function login(credentials) {
  console.log('Login attempt:', credentials); // Password exposed!
  const response = await apiClient.post('/api/login', credentials);
  console.log('Token:', response.token); // Token exposed!
  return response;
}

// ✅ Good - No sensitive data in logs
async function login(credentials) {
  try {
    const response = await apiClient.post('/api/login', credentials);
    // Don't log token
    return response;
  } catch (error) {
    console.error('Login failed'); // Generic message
    throw new Error('Invalid credentials');
  }
}
```

### Issue: Missing Authorization Check
```typescript
// ❌ Bad - No permission check
function DeleteUserButton({ userId }) {
  const handleDelete = async () => {
    await apiClient.delete(`/api/users/${userId}`);
  };
  return <button onClick={handleDelete}>Delete User</button>;
}

// ✅ Good - Check user permissions
function DeleteUserButton({ userId }) {
  const { user } = useAuth();
  const canDelete = user?.role === 'admin' || user?.id === userId;

  if (!canDelete) return null;

  const handleDelete = async () => {
    try {
      await apiClient.delete(`/api/users/${userId}`);
    } catch (error) {
      toast({ title: 'Error', description: 'Unauthorized' });
    }
  };

  return <button onClick={handleDelete}>Delete User</button>;
}
```

### Issue: Insecure Token Storage
```typescript
// ❌ Bad - Token in localStorage
localStorage.setItem('token', response.token);

// ✅ Good - Token in secure httpOnly cookie
// Handled by backend with Set-Cookie header
// Automatically sent with requests
```

### Issue: Missing CORS Protection
```typescript
// ❌ Bad - No CORS configuration
// API accepts requests from any origin

// ✅ Good - Proper CORS configuration
// Backend sets: Access-Control-Allow-Origin: https://yourdomain.com
// Prevents cross-origin attacks
```

## Security Testing Checklist

- [ ] Run npm audit regularly
- [ ] Include security tests in test suite
- [ ] Perform input fuzzing tests
- [ ] Test authentication flows thoroughly
- [ ] Test authorization boundaries
- [ ] Review sensitive data handling
- [ ] Check for information disclosure
- [ ] Validate error messages
- [ ] Test with security linters (ESLint)
- [ ] Perform code security review
- [ ] Test on different browsers
- [ ] Validate HTTPS everywhere

## Security Tools

- **npm audit**: Dependency vulnerability scanning
- **ESLint security plugins**: Code security checks
- **OWASP ZAP**: Penetration testing
- **Burp Suite**: Security testing
- **SonarQube**: Code quality and security
- **Snyk**: Continuous vulnerability scanning

---

**Template Version:** 1.0
**Last Updated:** April 2026
**Integration:** Part of SDLC AI Security Review process