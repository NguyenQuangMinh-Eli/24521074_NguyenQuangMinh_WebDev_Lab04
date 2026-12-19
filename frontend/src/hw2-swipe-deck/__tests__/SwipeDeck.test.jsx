import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SwipeDeck from '../SwipeDeck.jsx';

const TEST_PROFILES = [
  { _id: 'p1', name: 'Minh Anh', age: 21, role: 'Frontend Dev', bio: 'React 19' },
  { _id: 'p2', name: 'Quang Huy', age: 22, role: 'Backend Dev', bio: 'Express 4' },
  { _id: 'p3', name: 'Thu Trang', age: 20, role: 'UI/UX Designer', bio: 'WCAG 2.2 AA' },
];

function firePointer(element, eventName, { clientX, clientY }) {
  const event = new Event(eventName, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clientX', { value: clientX });
  Object.defineProperty(event, 'clientY', { value: clientY });
  fireEvent(element, event);
}

describe('HW2 Frontend — SwipeDeck (Hẹn Hò Nhưng Không Yêu)', () => {
  it('renders the top profile card with accessible icon-only action buttons', () => {
    render(<SwipeDeck profiles={TEST_PROFILES} />);

    expect(screen.getByRole('heading', { name: /minh anh/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^pass profile$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^like profile$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^super like profile$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^undo last swipe$/i })).toBeDisabled();
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('0');
  });

  it('handles keyboard ArrowRight (+10), ArrowLeft (-5), ArrowUp (+20), and Backspace LIFO undo', async () => {
    const onSwipe = vi.fn();
    render(<SwipeDeck profiles={TEST_PROFILES} onSwipe={onSwipe} />);

    const deck = screen.getByTestId('swipe-deck-region');
    deck.focus();

    // ArrowRight => LIKE (+10)
    fireEvent.keyDown(deck, { key: 'ArrowRight' });
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('10');
    expect(screen.getByRole('heading', { name: /quang huy/i })).toBeInTheDocument();
    expect(onSwipe).toHaveBeenLastCalledWith(
      expect.objectContaining({ profileId: 'p1', direction: 'right', type: 'LIKE' })
    );

    // ArrowLeft => PASS (-5) => total 5
    fireEvent.keyDown(deck, { key: 'ArrowLeft' });
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('5');
    expect(screen.getByRole('heading', { name: /thu trang/i })).toBeInTheDocument();

    // ArrowUp => SUPER_LIKE (+20) => total 25
    fireEvent.keyDown(deck, { key: 'ArrowUp' });
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('25');
    expect(screen.getByText(/no more profiles/i)).toBeInTheDocument();

    // Backspace => LIFO undo restores Thu Trang and score returns to 5
    fireEvent.keyDown(deck, { key: 'Backspace' });
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('5');
    expect(screen.getByRole('heading', { name: /thu trang/i })).toBeInTheDocument();

    // Undo again => restores Quang Huy and score returns to 10
    fireEvent.keyDown(deck, { key: 'Backspace' });
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('10');
    expect(screen.getByRole('heading', { name: /quang huy/i })).toBeInTheDocument();
  });

  it('handles pointer gestures (dx > 50 right/LIKE, dx < -50 left/PASS, ignores small drags)', () => {
    const onSwipe = vi.fn();
    render(<SwipeDeck profiles={TEST_PROFILES} onSwipe={onSwipe} />);

    const card = screen.getByTestId('active-swipe-card');

    // Small drag (dx = 20) should be ignored
    firePointer(card, 'pointerdown', { clientX: 100, clientY: 100 });
    firePointer(card, 'pointerup', { clientX: 120, clientY: 100 });
    expect(screen.getByRole('heading', { name: /minh anh/i })).toBeInTheDocument();
    expect(onSwipe).not.toHaveBeenCalled();

    // Right swipe (dx = 80 > 50) => LIKE (+10)
    firePointer(card, 'pointerdown', { clientX: 100, clientY: 100 });
    firePointer(card, 'pointerup', { clientX: 180, clientY: 105 });
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('10');
    expect(screen.getByRole('heading', { name: /quang huy/i })).toBeInTheDocument();

    // Left swipe (dx = -70 < -50) => PASS (-5) => score 5
    const nextCard = screen.getByTestId('active-swipe-card');
    firePointer(nextCard, 'pointerdown', { clientX: 200, clientY: 100 });
    firePointer(nextCard, 'pointerup', { clientX: 130, clientY: 100 });
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('5');
    expect(screen.getByRole('heading', { name: /thu trang/i })).toBeInTheDocument();
  });

  it('supports clicking action buttons and Undo button', async () => {
    const user = userEvent.setup();
    render(<SwipeDeck profiles={TEST_PROFILES} />);

    await user.click(screen.getByRole('button', { name: /super like profile/i }));
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('20');
    expect(screen.getByRole('heading', { name: /quang huy/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /undo last swipe/i }));
    expect(screen.getByTestId('swipe-score')).toHaveTextContent('0');
    expect(screen.getByRole('heading', { name: /minh anh/i })).toBeInTheDocument();
  });
});
