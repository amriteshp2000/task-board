import React from 'react';
import { CSSTransition } from 'react-transition-group';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  return (
    <CSSTransition in={isOpen} timeout={300} classNames="modal-fade" unmountOnExit>
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <div
          className="bg-white dark:bg-slate-800 border border-blue-100 dark:border-white/10 rounded-2xl shadow-lg p-6 w-full max-w-sm animate-bounce-in"
          onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside the modal
        >
          <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{title}</h2>
          <p className="text-slate-600 dark:text-white/60 text-sm mb-6">{message}</p>
          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-white/70 bg-slate-100 dark:bg-white/10 rounded-lg hover:bg-slate-200 dark:hover:bg-white/20 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </div>
    </CSSTransition>
  );
};

export default ConfirmationModal;