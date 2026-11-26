import { z } from 'zod';

export const contactLimits = {
  name: { min: 2, max: 80 },
  email: { max: 254 },
  phone: { max: 30 },
  message: { min: 10, max: 2000 },
} as const;

export const contactSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(contactLimits.name.min, 'Please enter at least 2 characters for your name.')
      .max(contactLimits.name.max, 'Name must be 80 characters or fewer.'),
    email: z
      .string()
      .trim()
      .min(1, 'Please enter your email address.')
      .max(contactLimits.email.max, 'Email must be 254 characters or fewer.')
      .email('Please enter a valid email address.'),
    phone: z
      .string()
      .trim()
      .max(contactLimits.phone.max, 'Phone number must be 30 characters or fewer.')
      .refine(
        (value) => value === '' || /^[+\d][\d\s()-]{6,29}$/.test(value),
        'Please enter a valid phone number, or leave this blank.'
      ),
    message: z
      .string()
      .trim()
      .min(contactLimits.message.min, 'Please write at least 10 characters.')
      .max(contactLimits.message.max, 'Message must be 2000 characters or fewer.'),
  })
  .strict();

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;
export type ContactFieldErrors = Partial<Record<ContactField, string>>;

export const emptyContactForm: ContactInput = {
  name: '',
  email: '',
  phone: '',
  message: '',
};

export function getContactFieldErrors(error: z.ZodError): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field !== 'string' || !(field in emptyContactForm)) continue;
    if (!errors[field as ContactField]) {
      errors[field as ContactField] = issue.message;
    }
  }

  return errors;
}
