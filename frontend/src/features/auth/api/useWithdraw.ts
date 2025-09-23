import { useMutation } from '@tanstack/react-query';
import { deleteUser } from './withdrawApi';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export const useWithdraw = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      toast.success('회원탈퇴가 완료되었습니다.');
      navigate('/login');
    },
    onError: (error) => {
      console.error('회원탈퇴 실패:', error);
      toast.error('회원탈퇴 중 오류가 발생했습니다.');
    },
  });
};
