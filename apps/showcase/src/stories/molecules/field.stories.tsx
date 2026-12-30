import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  Input,
} from "@ascom/ui";
import type { Meta, StoryObj } from "@storybook/react-vite";
export default {
  title: "Molecules/Field",
  component: Field,
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-sm">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Field>;

export const Default: StoryObj = {
  render: () => (
    <Field>
      <FieldLabel htmlFor="title">Title</FieldLabel>
      <Input id="title" />
    </Field>
  ),
};
export const Description: StoryObj = {
  render: () => (
    <Field>
      <FieldLabel htmlFor="username">Username</FieldLabel>
      <Input id="username" aria-describedby="hint" />
      <FieldDescription id="hint">
        Use letters, numbers and underscores.
      </FieldDescription>
    </Field>
  ),
};
export const Error: StoryObj = {
  render: () => (
    <Field data-invalid="true">
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input
        id="email"
        type="email"
        defaultValue="alex@"
        aria-invalid
        aria-describedby="email-error"
      />
      <FieldError id="email-error">Enter a valid email address.</FieldError>
    </Field>
  ),
};
export const Horizontal: StoryObj = {
  render: () => (
    <Field orientation="horizontal">
      <FieldLabel htmlFor="code">Code</FieldLabel>
      <FieldContent>
        <Input id="code" aria-describedby="code-hint" />
        <FieldDescription id="code-hint">Use six digits.</FieldDescription>
      </FieldContent>
    </Field>
  ),
};
export const Group: StoryObj = {
  name: "Field Group",
  render: () => (
    <FieldSet>
      <FieldLegend>Contact details</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input id="name" />
        </Field>
        <Field>
          <FieldLabel htmlFor="phone">Phone</FieldLabel>
          <Input type="tel" id="phone" />
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
};
