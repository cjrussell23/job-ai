import { Check } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { OnboardingStep } from "../steps";

export function StepList({ steps }: { steps: OnboardingStep[] }) {
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step, index) => (
        <li
          key={step.id}
          className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center"
        >
          <span
            className={
              step.done
                ? "flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                : "flex size-8 shrink-0 items-center justify-center rounded-full border text-muted-foreground"
            }
          >
            {step.done ? (
              <Check className="size-4" aria-label="Done" />
            ) : (
              <span className="text-sm font-medium">{index + 1}</span>
            )}
          </span>
          <div className="flex flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-medium">{step.title}</h2>
              {!step.required && <Badge variant="secondary">Optional</Badge>}
            </div>
            <p className="text-sm text-muted-foreground">{step.detail}</p>
          </div>
          <Button asChild variant={step.done ? "outline" : "default"} size="sm">
            <Link href={step.href}>{step.action}</Link>
          </Button>
        </li>
      ))}
    </ol>
  );
}
