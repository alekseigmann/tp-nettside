"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StepperProps {
  steps: {
    id: string;
    label: string;
    description?: string;
  }[];
  activeStep: number;
  onStepClick?: (step: number) => void;
  className?: string;
}

export function Stepper({
  steps,
  activeStep,
  onStepClick,
  className,
}: StepperProps) {
  return (
    <div className={cn("w-full", className)}>
      {/* Desktop view */}
      <div className="hidden md:flex items-center justify-between">
        {steps.map((step, index) => (
          <React.Fragment key={step.id}>
            <div
              className={cn(
                "flex flex-col items-center",
                onStepClick ? "cursor-pointer" : "cursor-default"
              )}
              onClick={() => onStepClick && onStepClick(index)}
            >
              <div
                className={cn(
                  "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors",
                  index < activeStep
                    ? "bg-tpBlue border-tpBlue text-white"
                    : index === activeStep
                      ? "border-tpBlue text-tpBlue"
                      : "border-gray-300 text-gray-300"
                )}
              >
                {index < activeStep ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>
              <div className="mt-2 text-center">
                <div
                  className={cn(
                    "text-sm font-medium",
                    index <= activeStep ? "text-tpBlue" : "text-gray-500"
                  )}
                >
                  {step.label}
                </div>
                {step.description && (
                  <div className="text-xs text-gray-500 max-w-[120px] text-center">
                    {step.description}
                  </div>
                )}
              </div>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-0.5 mx-2",
                  index < activeStep ? "bg-tpBlue" : "bg-gray-300"
                )}
              />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Mobile view */}
      <div className="flex md:hidden flex-col">
        <div className="flex items-center justify-between mb-4">
          {steps.map((step, index) => (
            <React.Fragment key={step.id}>
              <div
                className={cn(
                  "flex flex-col items-center",
                  onStepClick ? "cursor-pointer" : "cursor-default"
                )}
                onClick={() => onStepClick && onStepClick(index)}
              >
                <div
                  className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors",
                    index < activeStep
                      ? "bg-tpBlue border-tpBlue text-white"
                      : index === activeStep
                        ? "border-tpBlue text-tpBlue"
                        : "border-gray-300 text-gray-300"
                  )}
                >
                  {index < activeStep ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <span className="text-xs">{index + 1}</span>
                  )}
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5",
                    index < activeStep ? "bg-tpBlue" : "bg-gray-300"
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>
        <div className="text-center">
          <div className="text-sm font-medium text-tpBlue">
            {steps[activeStep].label}
          </div>
          {steps[activeStep].description && (
            <div className="text-xs text-gray-500">
              {steps[activeStep].description}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function StepperContent({
  step,
  activeStep,
  children,
  className,
}: {
  step: number;
  activeStep: number;
  children: React.ReactNode;
  className?: string;
}) {
  if (step !== activeStep) return null;

  return (
    <div className={cn("mt-6 animate-in fade-in duration-300", className)}>
      {children}
    </div>
  );
}

export function StepperNavigation({
  activeStep,
  steps,
  onNext,
  onPrevious,
  isNextDisabled,
  isPreviousDisabled,
  className,
  isLoading,
}: {
  activeStep: number;
  steps: any[];
  onNext: () => void;
  onPrevious: () => void;
  isNextDisabled?: boolean;
  isPreviousDisabled?: boolean;
  className?: string;
  isLoading?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex justify-between mt-8 pt-4 border-t border-gray-200",
        className
      )}
    >
      <Button
        variant="outline"
        onClick={onPrevious}
        disabled={activeStep === 0 || isPreviousDisabled}
        className="bg-tpBlue border-tpBlue hover:bg-white text-white hover:text-tpBlue"
      >
        Tilbake
      </Button>
      <Button
        variant="outline"
        onClick={onNext}
        disabled={isNextDisabled || isLoading}
        className="bg-tpBlue border-tpBlue hover:bg-white text-white hover:text-tpBlue"
      >
        {isLoading ? (
          <span className="flex items-center">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {activeStep === steps.length - 1 ? "Fullfører..." : "Behandler..."}
          </span>
        ) : (
          <span>{activeStep === steps.length - 1 ? "Fullfør" : "Neste"}</span>
        )}
      </Button>
    </div>
  );
}
