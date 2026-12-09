import React from 'react';
import { Check } from 'lucide-react';

interface BookingStepperProps {
  currentStep: 1 | 2 | 3 | 4;
}

const STEPS = [
  { id: 1, label: 'Select Suite & Dates' },
  { id: 2, label: 'Guest Details' },
  { id: 3, label: 'Review Summary' },
  { id: 4, label: 'Secure Payment' },
] as const;

export const BookingStepper: React.FC<BookingStepperProps> = ({ currentStep }) => {
  return (
    <nav aria-label="Reservation Progress" className="w-full py-4">
      <ol className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {STEPS.map((step) => {
          const isCompleted = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          return (
            <li
              key={step.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-colors ${
                isCurrent
                  ? 'bg-[#143024] text-[#FAF8F4] border-[#143024]'
                  : isCompleted
                    ? 'bg-[#EFECE4] text-[#143024] border-[#DCD6C8]'
                    : 'bg-white text-[#5A605C] border-[#E6E1D6]'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full text-xs font-semibold tabular-nums inline-flex items-center justify-center shrink-0 ${
                  isCurrent
                    ? 'bg-[#8EC43B] text-[#143024]'
                    : isCompleted
                      ? 'bg-[#143024] text-[#FAF8F4]'
                      : 'bg-[#EFECE4] text-[#5A605C]'
                }`}
              >
                {isCompleted ? <Check className="w-3.5 h-3.5" /> : step.id}
              </span>
              <span className="text-xs sm:text-sm font-medium truncate">
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
