import React from 'react';
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import OrderBookVolumeBar from './OrderBookVolumeBar';

describe('OrderBookVolumeBar', () => {
  describe('렌더링 테스트', () => {
    it('ASK 물량 바가 올바르게 렌더링된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={50} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toBeInTheDocument();
    });

    it('BID 물량 바가 올바르게 렌더링된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="bid" percentage={75} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toBeInTheDocument();
    });

    it('0% 물량 바가 렌더링된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={0} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toBeInTheDocument();
    });

    it('100% 물량 바가 렌더링된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={100} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toBeInTheDocument();
    });
  });

  describe('기능 테스트', () => {
    it('퍼센티지에 따라 너비가 설정된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={50} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toHaveStyle('width: 50%');
    });

    it('퍼센티지가 0일 때 너비가 0%로 설정된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={0} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toHaveStyle('width: 0%');
    });

    it('퍼센티지가 100일 때 너비가 100%로 설정된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={100} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toHaveStyle('width: 100%');
    });

    it('소수점 퍼센티지가 올바르게 설정된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={33.33} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toHaveStyle('width: 33.33%');
    });
  });

  describe('스타일링 테스트', () => {
    it('ASK 물량 바는 왼쪽 모서리가 둥글다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={50} />,
      );

      const volumeBar = container.querySelector('.rounded-l-lg');
      expect(volumeBar).toBeInTheDocument();
    });

    it('BID 물량 바는 오른쪽 모서리가 둥글다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="bid" percentage={50} />,
      );

      const volumeBar = container.querySelector('.rounded-r-lg');
      expect(volumeBar).toBeInTheDocument();
    });

    it('전환 애니메이션이 적용된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={50} />,
      );

      const volumeBar = container.querySelector('.transition-\\[width\\]');
      expect(volumeBar).toBeInTheDocument();
    });
  });

  describe('접근성 테스트', () => {
    it('aria-hidden 속성이 설정되어 있다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={50} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toBeInTheDocument();
    });
  });

  describe('커스텀 클래스 테스트', () => {
    it('추가 클래스가 적용된다', () => {
      const { container } = render(
        <OrderBookVolumeBar
          side="ask"
          percentage={50}
          className="custom-class"
        />,
      );

      const volumeBar = container.querySelector('.custom-class');
      expect(volumeBar).toBeInTheDocument();
    });
  });

  describe('엣지 케이스 테스트', () => {
    it('음수 퍼센티지가 올바르게 처리된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={-10} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toHaveStyle('width: -10%');
    });

    it('100을 초과하는 퍼센티지가 올바르게 처리된다', () => {
      const { container } = render(
        <OrderBookVolumeBar side="ask" percentage={150} />,
      );

      const volumeBar = container.querySelector('[aria-hidden="true"]');
      expect(volumeBar).toHaveStyle('width: 150%');
    });
  });
});
