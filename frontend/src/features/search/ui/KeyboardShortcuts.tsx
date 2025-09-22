const KeyboardShortcuts = () => {
  return (
    <div className="p-4 bg-gray-50 border-t border-gray-100">
      <div className="flex items-center justify-between text-sm text-gray-500">
        <div className="flex items-center gap-1">
          <kbd className="px-2 py-1 bg-white border border-gray-200 rounded text-xs">ESC</kbd>
          <span>닫기</span>
        </div>
        <div className="flex items-center gap-1">
          <kbd className="px-2 py-1 bg-white border border-gray-200 rounded text-xs">↑↓</kbd>
          <span>탐색</span>
        </div>
        <div className="flex items-center gap-1">
          <kbd className="px-2 py-1 bg-white border border-gray-200 rounded text-xs">Enter</kbd>
          <span>선택</span>
        </div>
      </div>
    </div>
  );
};

export default KeyboardShortcuts;
