export const SWIPE_SCORE_MAP = {
  LIKE: 10,
  PASS: -5,
  SUPER_LIKE: 20,
};

export function computeSwipeScore(history) {
  return history.reduce((acc, action) => {
    const delta = SWIPE_SCORE_MAP[action.type] ?? 0;
    return acc + delta;
  }, 0);
}
