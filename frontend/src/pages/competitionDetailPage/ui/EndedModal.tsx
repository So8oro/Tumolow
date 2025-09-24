import { Competition } from '@/entities/competition/model/response';
import { useRef } from 'react';
import Modal from '@/shared/ui/Modal';

interface EndedModalProps {
  competition: Competition;
  onClose?: () => void;
}

function EndedModal({ competition, onClose }: EndedModalProps) {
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
      subtitle="이미 종료된 대회"
      onClose={handleClose}
      contentRef={contentRef}
    >
      <div className="space-y-4">
        {competition.description && (
          <p className="text-gray-700">{competition.description}</p>
        )}

        <div className="rounded-lg bg-gray-50 p-4">
          <div className="flex items-center gap-2">
            <svg
              className="h-5 w-5 text-gray-600"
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
            <span className="text-sm font-medium text-gray-800">
              대회 종료일시
            </span>
          </div>
          <p className="mt-1 text-lg font-semibold text-gray-900">
            {formatDateTime(competition.endTime!)}
          </p>
        </div>

        <div className="rounded-lg bg-red-50 p-4">
          <div className="flex items-center gap-2">
            <svg
              className="h-5 w-5 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="text-sm font-medium text-red-800">
              대회가 이미 종료되었습니다
            </span>
          </div>
          <p className="mt-1 text-sm text-red-700">
            이 대회는 종료되어 참여할 수 없습니다. 다른 대회를 확인해보세요.
          </p>
        </div>
      </div>
    </Modal>
  );
}

export default EndedModal;
