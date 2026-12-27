import { type Toast, toastStore } from '@/components/toasts';
import { useStore } from '@/lib/store';
import '@/components/Toasts.css';

function ToastItem({ toast }: { toast: Toast }) {
  return (
    <ul className={`messages__${toast.type}`} role={toast.type === 'errors' ? 'alert' : 'status'}>
      {toast.messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  );
}

export function Toasts() {
  const toasts = useStore(toastStore);

  return (
    <div className="messages">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
}
