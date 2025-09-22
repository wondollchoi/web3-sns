"use client";
import { useEffect } from "react";

export default function Modal({
  open, onClose, title, children
}: { open:boolean; onClose:()=>void; title:string; children:React.ReactNode }) {
  useEffect(() => {
    const onEsc = (e:KeyboardEvent)=> e.key==="Escape" && onClose();
    document.addEventListener("keydown", onEsc);
    return ()=> document.removeEventListener("keydown", onEsc);
  }, [onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button 
            className="text-sm px-2 py-1 text-gray-500 hover:text-gray-700" 
            onClick={onClose}
          >
            ✕ 닫기
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}
