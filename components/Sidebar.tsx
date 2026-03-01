
import React, { useState } from 'react';
import { Plus, Layout, Search, GripVertical, Trash2 } from 'lucide-react';
import { PageFlow } from '../types';

interface SidebarProps {
  pages: PageFlow[];
  activePageId: string;
  onPageSelect: (id: string) => void;
  onAddPage: () => void;
  onRemovePage: (id: string) => void;
  onReorderPages: (fromIndex: number, toIndex: number) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  pages, 
  activePageId, 
  onPageSelect, 
  onAddPage, 
  onRemovePage,
  onReorderPages
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  return (
    <div className="w-full flex-shrink-0 border-r border-slate-800 flex flex-col h-full bg-slate-900/50">
      <div className="p-6">
        <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">Baseline Images</h2>
        <div className="relative group">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500 group-focus-within:text-purple-400 transition-colors" />
          <input 
            type="text" 
            placeholder="Filter Screen..." 
            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 transition-all"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 space-y-2">
        {pages.map((page, index) => (
          <div 
            key={page.id}
            draggable
            onDragStart={() => setDraggedIndex(index)}
            onDragOver={(e) => {
              e.preventDefault();
              if (draggedIndex !== null && draggedIndex !== index) {
                onReorderPages(draggedIndex, index);
                setDraggedIndex(index);
              }
            }}
            onDragEnd={() => setDraggedIndex(null)}
            onClick={() => onPageSelect(page.id)}
            className={`group relative flex items-center p-3 rounded-xl cursor-pointer transition-all duration-200 ${
              activePageId === page.id 
              ? 'bg-purple-600/10 border border-purple-500/50' 
              : 'hover:bg-slate-800 border border-transparent'
            } ${draggedIndex === index ? 'opacity-40 grayscale scale-[0.98]' : ''}`}
          >
            <div className="mr-3 text-slate-600 group-hover:text-slate-400 transition-opacity flex-shrink-0 cursor-grab active:cursor-grabbing">
              <GripVertical size={16} />
            </div>
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium mr-4 flex-shrink-0 ${
              activePageId === page.id ? 'bg-purple-500 text-white' : 'bg-slate-800 text-slate-400'
            }`}>
              {index + 1}
            </div>
            <span className={`text-sm font-medium truncate flex-1 ${
              activePageId === page.id ? 'text-purple-300' : 'text-slate-300 group-hover:text-slate-100'
            }`}>
              {page.name}
            </span>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onRemovePage(page.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all flex-shrink-0"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      <div className="p-6 mt-auto">
        <button 
          onClick={onAddPage}
          className="w-full flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-xl transition-colors border border-dashed border-slate-700"
        >
          <Plus size={18} />
          <span className="truncate">Add Screen</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
