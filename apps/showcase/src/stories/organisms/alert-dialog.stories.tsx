import type { Meta, StoryObj } from "@storybook/react-vite";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import {
  Button,
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@ascom/ui";

const meta = {
  title: "Organisms/Alert Dialog",
  parameters: { layout: "centered" },
  args: { destructive: false },
  render: function Confirmation({ destructive }: { destructive: boolean }) {
    const [result, setResult] = useState("");
    const action = destructive ? "Delete draft" : "Publish draft";
    const variant = destructive ? "destructive" : "default";
    return (
      <div className="grid gap-3 text-center">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant={variant} onClick={() => setResult("")}>
              {action}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              {destructive && (
                <AlertDialogMedia>
                  <Trash2 aria-hidden className="text-destructive" />
                </AlertDialogMedia>
              )}
              <AlertDialogTitle>{action}?</AlertDialogTitle>
              <AlertDialogDescription>
                {destructive
                  ? "This permanently removes the draft. You cannot undo this action."
                  : "Everyone in your workspace will be able to read this draft."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant={variant}
                onClick={() =>
                  setResult(destructive ? "Draft deleted." : "Draft published.")
                }
              >
                {action}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <output>{result}</output>
      </div>
    );
  },
} satisfies Meta<{ destructive: boolean }>;
export default meta;
export const Default: StoryObj<typeof meta> = {};
export const Destructive: StoryObj<typeof meta> = {
  args: { destructive: true },
};
