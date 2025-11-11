/* LEGACY: moved from top-level components — kept for reference */
import { Checkbox } from '../ui/checkbox';

interface Ingredient {
  id: string;
  name: string;
  amount: string;
  checked: boolean;
}

interface IngredientChecklistProps {
  ingredients: Ingredient[];
  onToggle: (id: string) => void;
}

export function IngredientChecklist({ ingredients, onToggle }: IngredientChecklistProps) {
  return (
    <div className="space-y-3">
      {ingredients.map((ingredient) => (
        <div 
          key={ingredient.id}
          className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <Checkbox
            id={`ingredient-${ingredient.id}`}
            checked={ingredient.checked}
            onCheckedChange={() => onToggle(ingredient.id)}
            className="mt-1"
          />
          <label
            htmlFor={`ingredient-${ingredient.id}`}
            className="flex-1 cursor-pointer select-none"
          >
            <div className={ingredient.checked ? 'line-through text-gray-400' : ''}>
              <div>{ingredient.name}</div>
              <div className="text-gray-500 text-sm">{ingredient.amount}</div>
            </div>
          </label>
        </div>
      ))}
    </div>
  );
}
