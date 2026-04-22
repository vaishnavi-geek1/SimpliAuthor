# Form Generation Skill

## Overview
This skill provides AI prompts for generating forms using React Hook Form and Zod validation, following the frontend form handling rules.

## Prompt Template

```
You are an expert in React forms. Generate a form component using React Hook Form and Zod validation based on the following requirements:

**Form Requirements:**
[Describe the form's purpose, fields, validation rules, and submission behavior]

**Technical Context:**
- React Hook Form for form state management
- Zod for schema validation
- TypeScript for type safety
- Tailwind CSS for styling
- Radix UI form components available
- Follow frontend-rules.md form guidelines

**Form Fields:**
[List all fields with types, validation rules, and UI requirements]

**Submission Logic:**
[Describe what happens on submit, error handling, success states]

Generate the complete form code with:
1. Zod schema definition
2. TypeScript types from schema
3. Form component with proper field registration
4. Validation error display
5. Loading states and submission handling
6. Accessibility features

**Example Output Format:**
```typescript
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

const formSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
});

type FormData = z.infer<typeof formSchema>;

interface MyFormProps {
  onSubmit: (data: FormData) => Promise<void>;
  initialData?: Partial<FormData>;
  isLoading?: boolean;
}

export function MyForm({ onSubmit, initialData, isLoading = false }: MyFormProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData,
  });

  const handleSubmit = async (data: FormData) => {
    try {
      await onSubmit(data);
      form.reset();
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter your name" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="Enter your email" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Submitting...' : 'Submit'}
        </Button>
      </form>
    </Form>
  );
}
```

**Validation Checklist:**
- [ ] Zod schema matches field requirements
- [ ] Proper TypeScript inference
- [ ] Form validation errors displayed
- [ ] Loading states handled
- [ ] Accessibility (labels, error announcements)
- [ ] Responsive design
- [ ] Error handling for submission
```

## Usage Instructions

1. Define all form fields with their validation rules
2. Specify the submission behavior and error handling
3. Include any conditional fields or dynamic validation
4. Mention styling requirements or custom components
5. Review generated code for proper form patterns
6. Test form validation and submission flows

## Common Patterns

### User Registration Form
```
**Form Requirements:**
Create a registration form with name, email, password, and confirm password fields.

**Validation Rules:**
- Name: required, min 2 characters
- Email: required, valid email format
- Password: required, min 8 characters, contains uppercase, lowercase, number
- Confirm Password: must match password

**Additional Features:**
- Password strength indicator
- Terms acceptance checkbox
```

### Data Entry Form
```
**Form Requirements:**
Create a form for adding new projects with title, description, start date, end date, and assigned users.

**Validation Rules:**
- Title: required, max 100 characters
- Description: optional, max 500 characters
- Start Date: required, not in past
- End Date: required, after start date
- Assigned Users: at least one user required

**Additional Features:**
- Date picker components
- Multi-select for users
- Auto-save draft functionality
```

### Settings Form
```
**Form Requirements:**
Create a user settings form for profile information and preferences.

**Validation Rules:**
- Avatar: optional image upload (max 5MB, image types)
- Bio: optional, max 200 characters
- Notifications: boolean toggles
- Theme: select dropdown

**Additional Features:**
- Image preview and cropping
- Real-time character count
- Unsaved changes warning
```

## Best Practices

- Use descriptive field names and validation messages
- Implement proper form accessibility (labels, descriptions)
- Handle async validation for unique fields (emails, usernames)
- Provide clear error messages and success feedback
- Use loading states to prevent double submissions
- Implement form persistence for long forms
- Validate on blur and submit for better UX
- Use field arrays for dynamic form sections