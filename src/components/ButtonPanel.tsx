import React from 'react';
import type { ActionButton } from '../types';

/**
 * Props for ButtonPanel component
 */
interface ButtonPanelProps {
  buttons: ActionButton[];
  onActionClick: (actionId: string) => void;
  isLoading: boolean;
  activeAction: string | null;
  disabled?: boolean;
}

/**
 * Button panel component for action buttons
 * Displays configurable action buttons that send structured requests
 */
const ButtonPanel: React.FC<ButtonPanelProps> = ({
  buttons,
  onActionClick,
  isLoading,
  activeAction,
  disabled = false,
}) => {
  if (buttons.length === 0) {
    return null;
  }

  return (
    <div
      className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 p-3"
      role="toolbar"
      aria-label="Action buttons"
    >
      <div className="flex flex-wrap gap-2">
        {buttons.map((button) => {
          const isActive = activeAction === button.id;
          const isDisabled = isLoading || disabled;

          return (
            <button
              key={button.id}
              onClick={() => onActionClick(button.id)}
              disabled={isDisabled}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
              aria-label={button.description || button.label}
              aria-pressed={isActive}
              title={button.description}
            >
              {button.label}
              {isActive && isLoading && (
                <span className="ml-2 inline-block">
                  <div className="animate-spin rounded-full h-3 w-3 border-2 border-current border-t-transparent"></div>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active action indicator */}
      {activeAction && (
        <div
          className="mt-2 text-xs text-blue-600 dark:text-blue-400"
          role="status"
          aria-live="polite"
        >
          Active action: {buttons.find(b => b.id === activeAction)?.label || activeAction}
        </div>
      )}
    </div>
  );
};

export default ButtonPanel;
