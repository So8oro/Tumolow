/**
 * 날짜 관련 유틸리티 함수들
 */

/**
 * 타임스탬프에서 'M월 D일' 형식의 문자열을 반환합니다.
 */
export const formatDateToMonthDay = (timestamp: number): string => {
  const date = new Date(timestamp);
  return date.toLocaleDateString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
  });
};

/**
 * 데이터를 날짜별로 그룹화하고 정렬합니다.
 * @param data - 그룹화할 데이터 배열 (orderTime 속성을 포함해야 함)
 * @param descending - true이면 최신순으로 정렬 (기본값: true)
 * @returns 날짜를 키로 하는 객체
 */
export const groupByDate = <T extends { orderTime: number }>(
  data: T[],
  descending: boolean = true
): Record<string, T[]> => {
  const sortedData = [...data].sort((a, b) =>
    descending ? b.orderTime - a.orderTime : a.orderTime - b.orderTime
  );

  return sortedData.reduce((groups, item) => {
    const dateKey = formatDateToMonthDay(item.orderTime);
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(item);
    return groups;
  }, {} as Record<string, T[]>);
};
