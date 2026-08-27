export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4" onClick={onCancel}>
      <div
        className="card w-full max-w-sm p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold text-gray-700 tracking-wider">{title}</h3>
        <p className="mt-3 text-gray-600 leading-relaxed">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="btn text-primary border-primary md:border-2 hover:bg-primary hover:text-white transition ease-out duration-500">
            {cancelLabel}
          </button>
          <button onClick={onConfirm} className="btn text-white bg-primary hover:bg-opacity-80 transition ease-out duration-500">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}