
import React from 'react';
import { MinusCircle, GripVertical } from 'lucide-react';
import { ActionType, AutomationStep, LocatorSubtype, WaitSubtype, CaptureSubtype, StepSubtype } from '../types';

interface StepRowProps {
  index: number;
  step: AutomationStep;
  onUpdate: (updated: Partial<AutomationStep>) => void;
  onRemove: () => void;
  onDragStart: (index: number) => void;
  onDragOver: (index: number) => void;
  onDragEnd: () => void;
}

const StepRow: React.FC<StepRowProps> = ({ 
  index, 
  step, 
  onUpdate, 
  onRemove, 
  onDragStart, 
  onDragOver, 
  onDragEnd 
}) => {
  const renderSubtypeSelect = () => {
    let options: string[] = [];
    switch (step.type) {
      case ActionType.LOCATOR: options = Object.values(LocatorSubtype); break;
      case ActionType.WAIT: options = Object.values(WaitSubtype); break;
      case ActionType.CAPTURE: options = Object.values(CaptureSubtype); break;
      case ActionType.STEP: options = Object.values(StepSubtype); break;
    }

    return (
      <select 
        value={step.subtype}
        onChange={(e) => onUpdate({ subtype: e.target.value })}
        className="w-32 bg-slate-950 border border-slate-800 text-xs text-slate-400 rounded-lg px-2 py-2 focus:ring-1 focus:ring-purple-500 focus:outline-none"
      >
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    );
  };

  const renderActionInput = () => {
    if (step.type === ActionType.LOCATOR) {
      return (
        <select 
          value={step.actionValue}
          onChange={(e) => onUpdate({ actionValue: e.target.value })}
          className="w-24 bg-slate-950 border border-slate-800 text-xs text-slate-400 rounded-lg px-2 py-2 focus:ring-1 focus:ring-purple-500 focus:outline-none"
        >
          <option value="Click">Click</option>
          <option value="Visible">Visible</option>
        </select>
      );
    }
    
    if (step.type === ActionType.STEP) {
      return (
        <select 
          value={step.actionValue}
          onChange={(e) => onUpdate({ actionValue: e.target.value })}
          className="w-24 bg-slate-950 border border-slate-800 text-xs text-slate-400 rounded-lg px-2 py-2 focus:ring-1 focus:ring-purple-500 focus:outline-none"
        >
          <option value="1x">1x</option>
          <option value="2x">2x</option>
          <option value="3x">3x</option>
          <option value="5x">5x</option>
        </select>
      );
    }

    if (step.type === ActionType.WAIT) {
      return (
        <select 
          value={step.actionValue}
          onChange={(e) => onUpdate({ actionValue: e.target.value })}
          className="w-24 bg-slate-950 border border-slate-800 text-xs text-slate-400 rounded-lg px-2 py-2 focus:ring-1 focus:ring-purple-500 focus:outline-none"
        >
          <option value="sec">sec</option>
          <option value="ms">ms</option>
        </select>
      );
    }

    return (
      <div className="w-24 bg-slate-900 border border-slate-800 text-xs text-slate-600 rounded-lg px-2 py-2 text-center select-none">
        Auto
      </div>
    );
  };

  return (
    <div 
      draggable
      onDragStart={() => onDragStart(index)}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver(index);
      }}
      onDragEnd={onDragEnd}
      className="flex items-center gap-3 p-3 bg-slate-900/40 border border-slate-800/50 rounded-xl hover:border-slate-700 transition-all group active:scale-[0.99] active:shadow-lg active:shadow-purple-900/10"
    >
      <div className="text-slate-700 group-hover:text-slate-500 cursor-grab active:cursor-grabbing px-1">
        <GripVertical size={18} />
      </div>

      <select 
        value={step.type}
        onChange={(e) => {
          const newType = e.target.value as ActionType;
          let defaultSubtype = '';
          switch (newType) {
            case ActionType.LOCATOR: defaultSubtype = LocatorSubtype.UI_AUTOMATOR; break;
            case ActionType.WAIT: defaultSubtype = WaitSubtype.SEC; break;
            case ActionType.CAPTURE: defaultSubtype = CaptureSubtype.IMAGE; break;
            case ActionType.STEP: defaultSubtype = StepSubtype.DOWN; break;
          }
          onUpdate({ type: newType, subtype: defaultSubtype });
        }}
        className="w-32 bg-slate-950 border border-slate-800 text-sm text-slate-300 font-medium rounded-lg px-3 py-2 focus:ring-1 focus:ring-purple-500 focus:outline-none"
      >
        {Object.values(ActionType).map(type => <option key={type} value={type}>{type}</option>)}
      </select>

      <div className="flex items-center gap-2">
        {renderSubtypeSelect()}
      </div>

      <input 
        type="text" 
        value={step.value}
        onChange={(e) => onUpdate({ value: e.target.value })}
        placeholder={step.type === ActionType.LOCATOR ? "Selector..." : "Value..."}
        className="flex-1 bg-slate-950 border border-slate-800 rounded-lg py-2 px-4 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-purple-500"
      />

      <div className="flex items-center gap-2">
        {renderActionInput()}
      </div>

      <button 
        onClick={onRemove}
        className="text-slate-600 hover:text-red-400 p-2 transition-colors"
      >
        <MinusCircle size={20} />
      </button>
    </div>
  );
};

export default StepRow;
