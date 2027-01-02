"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button, Input, Textarea } from "@/components/ui";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(80),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  topic: z.string().min(1, "Choose a topic."),
  message: z
    .string()
    .trim()
    .min(20, "Add a little more detail (at least 20 characters).")
    .max(2000),
});
type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [checked, setChecked] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ContactValues>({ mode: "onBlur" });
  const validateLocally = (values: ContactValues) => {
    const result = contactSchema.safeParse(values);
    clearErrors();
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (
          field === "name" ||
          field === "email" ||
          field === "topic" ||
          field === "message"
        ) {
          setError(field, { type: "validate", message: issue.message });
        }
      }
      setChecked(false);
      return;
    }
    setChecked(true);
  };
  return (
    <form
      className="contact-form"
      onSubmit={handleSubmit(validateLocally)}
      noValidate
    >
      <label htmlFor="contact-name">Your name</label>
      <Input
        id="contact-name"
        autoComplete="name"
        {...register("name")}
        aria-invalid={!!errors.name}
        aria-describedby={errors.name ? "contact-name-error" : undefined}
      />
      {errors.name && (
        <span className="field-error" id="contact-name-error">
          {errors.name.message}
        </span>
      )}
      <label htmlFor="contact-email">Email address</label>
      <Input
        id="contact-email"
        type="email"
        autoComplete="email"
        {...register("email")}
        aria-invalid={!!errors.email}
        aria-describedby={errors.email ? "contact-email-error" : undefined}
      />
      {errors.email && (
        <span className="field-error" id="contact-email-error">
          {errors.email.message}
        </span>
      )}
      <label htmlFor="contact-topic">What is this about?</label>
      <select
        id="contact-topic"
        className="ui-select contact-select"
        defaultValue=""
        {...register("topic")}
        aria-invalid={!!errors.topic}
      >
        <option value="" disabled>
          Choose a topic
        </option>
        <option>Learning platform</option>
        <option>Plans and pricing</option>
        <option>Privacy or accessibility</option>
        <option>Something else</option>
      </select>
      {errors.topic && (
        <span className="field-error">{errors.topic.message}</span>
      )}
      <label htmlFor="contact-message">Your message</label>
      <Textarea
        id="contact-message"
        rows={5}
        {...register("message")}
        aria-invalid={!!errors.message}
        aria-describedby={errors.message ? "contact-message-error" : undefined}
      />
      {errors.message && (
        <span className="field-error" id="contact-message-error">
          {errors.message.message}
        </span>
      )}
      <Button type="submit" size="lg">
        Check message details <span aria-hidden="true">→</span>
      </Button>
      {checked && (
        <p className="contact-notice" role="status">
          Your details passed validation. Message delivery is not connected, so
          nothing has been sent.
        </p>
      )}
      <p className="contact-form-foot">
        This form validates your details locally. It does not send or store your
        message.
      </p>
    </form>
  );
}
