import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldLabel,
  Input,
} from "@ascom/ui";
export default {
  title: "Organisms/Dialog",
  component: Dialog,
  parameters: { layout: "centered" },
} satisfies Meta<typeof Dialog>;
export const Default: StoryObj = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
          <DialogDescription>
            Press Tab to move through controls or Escape to close this dialog.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  ),
};
export const WithForm: StoryObj = {
  render: function RenameExample() {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("Notes");
    return (
      <div className="grid gap-3 text-center">
        <output>{name}</output>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Rename</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rename file</DialogTitle>
              <DialogDescription>
                Choose a name for this file.
              </DialogDescription>
            </DialogHeader>
            <form
              className="grid gap-5"
              onSubmit={(event) => {
                event.preventDefault();
                const value = new FormData(event.currentTarget).get("name");
                if (typeof value === "string" && value.trim()) {
                  setName(value.trim());
                  setOpen(false);
                }
              }}
            >
              <Field>
                <FieldLabel htmlFor="file">File name</FieldLabel>
                <Input
                  id="file"
                  name="name"
                  defaultValue={name}
                  required
                  pattern=".*\S.*"
                  maxLength={60}
                />
              </Field>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    );
  },
};
export const Scrollable: StoryObj = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>View activity</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Recent activity</DialogTitle>
          <DialogDescription>Files edited this month.</DialogDescription>
        </DialogHeader>
        <ol
          tabIndex={0}
          aria-label="Recent files"
          className="max-h-[45dvh] divide-y overflow-y-auto rounded-md border px-3 focus-visible:outline-2"
        >
          {Array.from({ length: 30 }, (_, i) => (
            <li className="py-2 text-sm" key={i}>
              Report {30 - i}
            </li>
          ))}
        </ol>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  ),
};
