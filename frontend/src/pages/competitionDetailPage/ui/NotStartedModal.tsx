import { Competition } from '@/entities/competition/model/response';
import { useRef } from 'react';
import Modal from '@/shared/ui/Modal';

interface NotStartedModalProps {
  competition: Competition;
  onClose?: () => void;
}

function NotStartedModal({ competition, onClose }: NotStartedModalProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);

  const handleClose = () => {
    onClose?.();
  };

  const formatDateTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Modal
      title={competition.name}
      subtitle="아직 시작하지 않은 대회"
      onClose={handleClose}
      contentRef={contentRef}
    >
      <div className="space-y-4">
        {competition.description && (
          <p className="text-gray-700">{competition.description}</p>
        )}

        <div className="rounded-lg bg-amber-50 p-4">
          <div className="flex items-center gap-2">
            <svg
              className="h-5 w-5 text-amber-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm font-medium text-amber-800">
              대회 시작 예정일시
            </span>
          </div>
          <p className="mt-1 text-lg font-semibold text-amber-900">
            {formatDateTime(competition.startTime)}
          </p>
        </div>
      </div>
    </Modal>
  );
}

export default NotStartedModal;
