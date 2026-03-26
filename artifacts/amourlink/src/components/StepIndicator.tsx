type StepIndicatorProps = {
  currentStep: number;
  totalSteps: number;
};

export function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-0 mb-5">
      {Array.from({ length: totalSteps }).map((_, i) => {
        const stepNum = i + 1;
        const isDone = stepNum < currentStep;
        const isCurrent = stepNum === currentStep;
        const isLast = stepNum === totalSteps;

        return (
          <div key={i} className="flex items-center">
            <div
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                isDone
                  ? "bg-green-500"
                  : isCurrent
                  ? "bg-rose-600"
                  : "bg-gray-600"
              }`}
            />
            {!isLast && (
              <div
                className={`h-0.5 w-10 transition-all duration-300 ${
                  isDone ? "bg-rose-600" : "bg-gray-600"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
