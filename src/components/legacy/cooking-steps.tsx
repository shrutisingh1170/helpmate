/* LEGACY: moved from top-level components — kept for reference */
import { useState } from 'react';
import { Timer } from '../timer';
import { Badge } from '../ui/badge';
import { Check } from 'lucide-react';

interface Step {
  id: string;
  title: string;
  description: string;
  timerDuration?: number;
}

interface CookingStepsProps {
  steps: Step[];
}

export function CookingSteps({ steps }: CookingStepsProps) {
  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set());

  const toggleStepComplete = (id: string) => {
    const newCompleted = new Set(completedSteps);
    if (newCompleted.has(id)) {
      newCompleted.delete(id);
    } else {
      newCompleted.add(id);
    }
    setCompletedSteps(newCompleted);
  };

  return (
    <div className="space-y-6">
      {steps.map((step, index) => {
        const isCompleted = completedSteps.has(step.id);
        
        return (
          <div 
            key={step.id}
            className={`relative pl-8 pb-6 ${
              index !== steps.length - 1 ? 'border-l-2 border-gray-200' : ''
            }`}
          >
            {/* Step Number Circle */}
            <div 
              className={`absolute -left-[17px] top-0 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-all ${
                isCompleted 
                  ? 'bg-green-600 text-white' 
                  : 'bg-white border-2 border-orange-600 text-orange-600'
              }`}
              onClick={() => toggleStepComplete(step.id)}
            >
              {isCompleted ? (
                <Check className="w-5 h-5" />
              ) : (
                <span>{index + 1}</span>
              )}
            </div>

            {/* Step Content */}
            <div className={`ml-4 ${isCompleted ? 'opacity-60' : ''}`}>
              <div className="flex items-center gap-3 mb-2">
                <h3>{step.title}</h3>
                {step.timerDuration && (
                  <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                    ~{Math.floor(step.timerDuration / 60)} min
                  </Badge>
                )}
              </div>
              
              <p className="text-gray-600 mb-3">
                {step.description}
              </p>

              {/* Timer Component */}
              {step.timerDuration && (
                <Timer duration={step.timerDuration} stepTitle={step.title} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
