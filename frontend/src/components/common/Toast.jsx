import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { removeToast } from '../../store/toastSlice';

export default function ToastContainer() {
  const { items } = useSelector((state) => state.toast);
  const dispatch = useDispatch();

  useEffect(() => {
    if (items.length === 0) return;
    const timer = setTimeout(() => {
      dispatch(removeToast(items[0].id));
    }, 3200);
    return () => clearTimeout(timer);
  }, [items, dispatch]);

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {items.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium transition-all ${
            toast.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-forest border-forest-dark text-white'
          }`}
        >
          {toast.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
          <span className="flex-1">{toast.message}</span>
          <button
            onClick={() => dispatch(removeToast(toast.id))}
            className="opacity-70 hover:opacity-100"
            aria-label="Close notification"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}
