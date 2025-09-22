import React, { Component, ReactNode } from 'react';
import { toast } from 'sonner';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class GlobalErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, errorInfo: unknown) {
    console.error('Global Error Boundary caught an error:', error, errorInfo);
    
    // 에러 타입에 따라 다른 메시지 표시
    if (error instanceof Error) {
      if (error.message.includes('403')) {
        toast.error('인증이 필요합니다', {
          description: '로그인 후 다시 시도해주세요.',
          duration: 3000,
        });
      } else if (error.message.includes('404')) {
        toast.error('요청한 데이터를 찾을 수 없습니다', {
          description: '잠시 후 다시 시도해주세요.',
          duration: 3000,
        });
      } else if (error.message.includes('500')) {
        toast.error('서버 오류가 발생했습니다', {
          description: '잠시 후 다시 시도해주세요.',
          duration: 3000,
        });
      } else {
        toast.error('오류가 발생했습니다', {
          description: '잠시 후 다시 시도해주세요.',
          duration: 3000,
        });
      }
    } else {
      toast.error('알 수 없는 오류가 발생했습니다', {
        description: '페이지를 새로고침해주세요.',
        duration: 3000,
      });
    }

    // 에러 상태를 리셋하여 컴포넌트가 다시 렌더링되도록 함
    setTimeout(() => {
      this.setState({ hasError: false });
    }, 100);
  }

  render() {
    if (this.state.hasError) {
      // 에러 발생 시 빈 div를 반환하여 UI가 깨지지 않도록 함
      return <div style={{ display: 'none' }} />;
    }

    return this.props.children;
  }
}
