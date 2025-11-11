import React from 'react';
import { NotificationType } from '../App';
import { XMarkIcon, CheckCircleIcon, XCircleIcon } from './Icons'; // Assuming ExclamationTriangleIcon is also in Icons

interface NotificationProps {
  message: string;
  type: NotificationType;
  onClose: () => void;
}

export const Notification: React.FC<NotificationProps> = ({ message, type, onClose }) => {
  const baseClasses = "fixed bottom-5 right-5 w-full max-w-sm p-4 rounded-lg shadow-lg flex items-center gap-3 z-50 transition-transform transform translate-y-0 opacity-100";
  const typeClasses = {
    success: 'bg-success/90 text-white',
    error: 'bg-danger/90 text-white',
    info: 'bg-brand-primary/90 text-white',
  };

  const Icon = {
    success: <CheckCircleIcon className="w-6 h-6"/>,
    error: <XCircleIcon className="w-6 h-6"/>,
    info: <CheckCircleIcon className="w-6 h-6"/>, // Or another icon
  }[type];

  return (
    <div className={`${baseClasses} ${typeClasses[type]}`}>
      {Icon}
      <span className="flex-grow">{message}</span>
      <button onClick={onClose} className="p-1 rounded-full hover:bg-white/20">
        <XMarkIcon className="w-5 h-5" />
      </button>
    </div>
  );
};


interface EmptyStateProps {
  title: string;
  message: string;
  buttonText: string;
  onButtonClick: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, message, buttonText, onButtonClick }) => {
  return (
    <div className="text-center bg-white p-12 rounded-xl shadow-md border border-neutral-medium">
      <h2 className="text-2xl font-bold text-neutral-darkest">{title}</h2>
      <p className="mt-2 text-neutral-dark max-w-md mx-auto">{message}</p>
      <button
        onClick={onButtonClick}
        className="mt-6 bg-brand-primary text-white font-bold py-2 px-6 rounded-lg hover:bg-brand-secondary transition-colors"
      >
        {buttonText}
      </button>
    </div>
  );
};


interface CardProps {
    title: string;
    children: React.ReactNode;
    className?: string;
}

export const Card: React.FC<CardProps> = ({ title, children, className }) => {
    return (
        <div className={`bg-white p-6 rounded-xl shadow-md ${className}`}>
            <h2 className="text-xl font-semibold text-neutral-darkest mb-4">{title}</h2>
            {children}
        </div>
    );
};