import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import Home from './Home';

jest.mock('axios', () => ({ get: jest.fn() }));
jest.mock('../components/Movie', () => ({ title }) => <h2>{title}</h2>);

beforeEach(() => axios.get.mockReset());

test('shows the existing loading message and renders returned movies', async () => {
  axios.get.mockResolvedValue({
    data: { data: { movies: [{ id: 1, title: 'Fixture movie' }] } },
  });
  render(<Home />);
  expect(screen.getByText('Loading...')).toBeTruthy();
  expect(await screen.findByRole('heading', { name: 'Fixture movie' })).toBeTruthy();
});

test('cancels an outstanding request when navigating away', () => {
  axios.get.mockReturnValue(new Promise(() => {}));
  const { unmount } = render(<Home />);
  const suppliedSignal = axios.get.mock.calls[0][1]?.signal;
  expect(suppliedSignal?.aborted).toBe(false);
  unmount();
  expect(suppliedSignal.aborted).toBe(true);
});

test('handles an empty result when the upstream omits movies', async () => {
  axios.get.mockResolvedValue({ data: { data: { movie_count: 0 } } });
  render(<Home />);
  expect(await screen.findByText('No movies found.')).toBeTruthy();
});

test('exits loading and shows an error when the request fails', async () => {
  axios.get.mockRejectedValue(new Error('fixture failure'));
  render(<Home />);
  expect((await screen.findByRole('alert')).textContent).toBe('Could not load movies.');
  await waitFor(() => expect(screen.queryByText('Loading...')).toBeNull());
});
