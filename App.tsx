
import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import Sidebar from './components/Sidebar';
import StepRow from './components/StepRow';
import { PageFlow, ActionType, AutomationStep, LocatorSubtype } from './types';
import { generateJavaCode, generateFullFile } from './utils/javaGenerator';
import { parseJavaCodeToSteps } from './utils/javaParser';
import { Save, Copy, FileText, Plus, X, Download, Terminal, GripVertical, Edit3, Check } from 'lucide-react';

const App: React.FC = () => {
  const [pages, setPages] = useState<PageFlow[]>([
    {
      id: '1',
      name: 'Homescreen',
      steps: [
        { id: 's1', type: ActionType.LOCATOR, subtype: LocatorSubtype.UI_AUTOMATOR, value: 'btn_hero_cta', actionValue: 'Click' },
        { id: 's2', type: ActionType.WAIT, subtype: 'sec', value: '5', actionValue: 'sec' },
        { id: 's3', type: ActionType.CAPTURE, subtype: 'Image', value: 'Home_Screen', actionValue: 'Auto' }
      ]
    },
    { id: '2', name: 'Profile Page', steps: [] }
  ]);
  const [activePageId, setActivePageId] = useState<string>('1');
  const [isEditingCode, setIsEditingCode] = useState(false);
  const [manualCode, setManualCode] = useState('');

  // Resizing state
  const [sidebarWidth, setSidebarWidth] = useState(300);
  const [previewWidth, setPreviewWidth] = useState(480);
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const [isResizingPreview, setIsResizingPreview] = useState(false);

  // Drag and Drop state
  const [draggedStepIndex, setDraggedStepIndex] = useState<number | null>(null);

  const activePage = useMemo(() => pages.find(p => p.id === activePageId), [pages, activePageId]);

  // When switching pages or form changes, update manualCode if not in edit mode
  useEffect(() => {
    if (!isEditingCode && activePage) {
      setManualCode(generateJavaCode(activePage));
    }
  }, [activePage, isEditingCode]);

  const updateSteps = (pageId: string, updatedSteps: AutomationStep[]) => {
    setPages(prev => prev.map(p => p.id === pageId ? { ...p, steps: updatedSteps } : p));
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = e.target.value;
    setManualCode(newCode);

    // Real-time Sync: Parse code back to steps
    if (activePage) {
      const parsedSteps = parseJavaCodeToSteps(newCode);
      if (parsedSteps.length > 0 || newCode.trim() === '') {
        updateSteps(activePage.id, parsedSteps);
      }
    }
  };

  const handleAddStep = () => {
    if (!activePage) return;
    const newStep: AutomationStep = {
      id: Math.random().toString(36).substr(2, 9),
      type: ActionType.LOCATOR,
      subtype: LocatorSubtype.UI_AUTOMATOR,
      value: '',
      actionValue: 'Click'
    };
    updateSteps(activePage.id, [...activePage.steps, newStep]);
  };

  const handleUpdateStep = (stepId: string, data: Partial<AutomationStep>) => {
    if (!activePage) return;
    const newSteps = activePage.steps.map(s => s.id === stepId ? { ...s, ...data } : s);
    updateSteps(activePage.id, newSteps);
  };

  const handleRemoveStep = (stepId: string) => {
    if (!activePage) return;
    const newSteps = activePage.steps.filter(s => s.id !== stepId);
    updateSteps(activePage.id, newSteps);
  };

  const handleReorderSteps = (fromIndex: number, toIndex: number) => {
    if (!activePage) return;
    const newSteps = [...activePage.steps];
    const [movedStep] = newSteps.splice(fromIndex, 1);
    newSteps.splice(toIndex, 0, movedStep);
    updateSteps(activePage.id, newSteps);
  };

  const handleReorderPages = (fromIndex: number, toIndex: number) => {
    const newPages = [...pages];
    const [movedPage] = newPages.splice(fromIndex, 1);
    newPages.splice(toIndex, 0, movedPage);
    setPages(newPages);
  };

  const handleAddPage = () => {
    const newPage: PageFlow = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Screen',
      steps: []
    };
    setPages([...pages, newPage]);
    setActivePageId(newPage.id);
  };

  const handleRemovePage = (id: string) => {
    if (pages.length <= 1) return;
    setPages(pages.filter(p => p.id !== id));
    if (activePageId === id) {
      setActivePageId(pages[0].id);
    }
  };

  const handleExport = () => {
    const fullCode = generateFullFile(pages);
    const blob = new Blob([fullCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'AutomationFlows.java';
    a.click();
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(manualCode);
  };

  const handleReset = () => {
    if (!activePage) return;
    updateSteps(activePage.id, []);
  };

  // Resize Logic
  const startResizingSidebar = useCallback(() => setIsResizingSidebar(true), []);
  const startResizingPreview = useCallback(() => setIsResizingPreview(true), []);

  const stopResizing = useCallback(() => {
    setIsResizingSidebar(false);
    setIsResizingPreview(false);
  }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (isResizingSidebar) {
      const maxSidebar = window.innerWidth - previewWidth - 400;
      const newWidth = Math.max(180, Math.min(Math.min(500, maxSidebar), e.clientX));
      setSidebarWidth(newWidth);
    }
    if (isResizingPreview) {
      const maxPreview = window.innerWidth - sidebarWidth - 400;
      const newWidth = Math.max(300, Math.min(Math.min(900, maxPreview), window.innerWidth - e.clientX));
      setPreviewWidth(newWidth);
    }
  }, [isResizingSidebar, isResizingPreview, sidebarWidth, previewWidth]);

  useEffect(() => {
    if (isResizingSidebar || isResizingPreview) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    }
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizingSidebar, isResizingPreview, resize, stopResizing]);

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-200 overflow-hidden select-none">
      {/* 1. SIDEBAR PANEL */}
      <div style={{ width: sidebarWidth }} className="flex-shrink-0 flex h-full">
        <Sidebar
          pages={pages}
          activePageId={activePageId}
          onPageSelect={setActivePageId}
          onAddPage={handleAddPage}
          onRemovePage={handleRemovePage}
          onReorderPages={handleReorderPages}
        />
      </div>

      {/* LEFT RESIZER */}
      <div
        onMouseDown={startResizingSidebar}
        className={`w-1.5 z-50 cursor-col-resize group relative flex-shrink-0 transition-colors ${isResizingSidebar ? 'bg-purple-500' : 'bg-slate-900 hover:bg-slate-700'
          }`}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 p-0.5 rounded border border-slate-700 text-slate-500 pointer-events-none">
          <GripVertical size={12} />
        </div>
      </div>

      {/* 2. MAIN CONTENT PANEL */}
      <main className="flex-1 min-w-[400px] flex flex-col bg-slate-950">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/30 backdrop-blur-md">
          <div className="flex items-center gap-3 overflow-hidden">
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-slate-100 to-slate-400 bg-clip-text text-transparent truncate">
              Automation Pro
            </h1>
            <span className="bg-slate-800 text-slate-500 text-[10px] uppercase tracking-widest px-2 py-0.5 rounded font-bold border border-slate-700 hidden lg:inline">
              v2.5
            </span>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={handleReset}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors"
            >
              Reset
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold rounded-lg transition-all shadow-lg shadow-purple-900/20"
            >
              <Save size={16} />
              <span className="hidden sm:inline">Export Java</span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto overflow-x-hidden">
          <div className="max-w-4xl w-full mx-auto select-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-2xl font-bold text-white uppercase tracking-tight">Sequence</h2>
                  <span className="text-slate-500 text-sm font-medium">({activePage?.steps.length || 0} nodes)</span>
                </div>
                <p className="text-slate-500 text-sm">Design the execution flow for <span className="text-slate-300 font-semibold">{activePage?.name}</span>.</p>
              </div>
            </div>

            <div className="space-y-3 mb-8">
              {activePage?.steps.map((step, index) => (
                <StepRow
                  key={step.id}
                  index={index}
                  step={step}
                  onUpdate={(data) => handleUpdateStep(step.id, data)}
                  onRemove={() => handleRemoveStep(step.id)}
                  onDragStart={(i) => setDraggedStepIndex(i)}
                  onDragOver={(i) => {
                    if (draggedStepIndex !== null && draggedStepIndex !== i) {
                      handleReorderSteps(draggedStepIndex, i);
                      setDraggedStepIndex(i);
                    }
                  }}
                  onDragEnd={() => setDraggedStepIndex(null)}
                />
              ))}

              {activePage?.steps.length === 0 && (
                <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/10">
                  <Terminal size={40} className="text-slate-800 mb-4" />
                  <p className="text-slate-500 font-medium">Workspace Empty</p>
                  <p className="text-slate-600 text-sm mb-6">Add your first action to start generating code.</p>
                  <button
                    onClick={handleAddStep}
                    className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-xl transition-all border border-slate-700"
                  >
                    Add Step
                  </button>
                </div>
              )}
            </div>

            {activePage && activePage.steps.length > 0 && (
              <div className="flex items-center justify-center pt-6 border-t border-slate-900">
                <button
                  onClick={handleAddStep}
                  className="w-full flex items-center justify-center gap-2 py-5 bg-slate-900 hover:bg-slate-800 text-slate-500 hover:text-slate-300 font-medium rounded-2xl transition-all border border-dashed border-slate-800"
                >
                  <Plus size={20} />
                  <span>Insert Execution Step</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* RIGHT RESIZER */}
      <div
        onMouseDown={startResizingPreview}
        className={`w-1.5 z-50 cursor-col-resize group relative flex-shrink-0 transition-colors ${isResizingPreview ? 'bg-purple-500' : 'bg-slate-900 hover:bg-slate-700'
          }`}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 p-0.5 rounded border border-slate-700 text-slate-500 pointer-events-none">
          <GripVertical size={12} />
        </div>
      </div>

      {/* 3. CODE PREVIEW & EDITOR PANEL */}
      <aside style={{ width: previewWidth }} className="flex-shrink-0 flex flex-col bg-slate-900/10 border-l border-slate-900 overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/40 backdrop-blur-sm">
          <div className="flex items-center gap-2 overflow-hidden">
            <FileText size={16} className={`${isEditingCode ? 'text-amber-400 animate-pulse' : 'text-purple-400'} flex-shrink-0`} />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 truncate">
              {isEditingCode ? 'Live Editor' : 'Source Preview'}
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsEditingCode(!isEditingCode)}
              className={`flex items-center gap-1.5 text-[10px] font-bold px-2 py-1 rounded transition-all uppercase border ${isEditingCode
                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-400'
                  : 'bg-slate-800 border-slate-700 text-slate-500 hover:text-white'
                }`}
            >
              {isEditingCode ? <Check size={12} /> : <Edit3 size={12} />}
              {isEditingCode ? 'Finish' : 'Edit'}
            </button>
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 hover:text-white transition-colors uppercase bg-slate-800 px-2 py-1 rounded border border-slate-700"
            >
              <Copy size={12} />
              Copy
            </button>
          </div>
        </div>

        <div className="flex-1 relative bg-[#080c14] overflow-hidden">
          {isEditingCode ? (
            <textarea
              value={manualCode}
              onChange={handleCodeChange}
              spellCheck={false}
              className="absolute inset-0 w-full h-full p-6 code-font text-[11px] leading-relaxed bg-transparent text-slate-300 focus:outline-none resize-none selection:bg-purple-500/30"
              placeholder="// Paste your Java Appium code here..."
            />
          ) : (
            <div className="h-full overflow-auto p-6 select-auto">
              <pre className="code-font text-[11px] leading-relaxed">
                {activePage ? (
                  <code className="text-slate-400">
                    {manualCode.split('\n').map((line, i) => (
                      <div key={i} className="flex group hover:bg-slate-800/30">
                        <span className="w-8 select-none text-slate-800 text-right pr-4 shrink-0 font-mono">{i + 1}</span>
                        <span className={`whitespace-pre truncate
                          ${line.includes('wait.until') ? 'text-purple-400' : ''}
                          ${line.includes('WebElement') ? 'text-blue-400' : ''}
                          ${line.includes('Assert') ? 'text-amber-500' : ''}
                          ${line.includes('Allure.step') ? 'text-emerald-500 italic' : ''}
                          ${line.includes('press') ? 'text-sky-400' : ''}
                        `}>
                          {line}
                        </span>
                      </div>
                    ))}
                  </code>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-700 italic gap-2">
                    <FileText size={32} className="opacity-20" />
                    <span>Select screen for source</span>
                  </div>
                )}
              </pre>
            </div>
          )}
          {isEditingCode && (
            <div className="absolute bottom-4 right-6 pointer-events-none">
              <span className="text-[9px] bg-amber-500 text-black px-1.5 py-0.5 rounded font-black uppercase shadow-2xl">Sync Active</span>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};

export default App;
