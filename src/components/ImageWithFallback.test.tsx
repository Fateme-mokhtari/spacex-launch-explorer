import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ImageWithFallback } from './ImageWithFallback';

describe('ImageWithFallback', () => {
  it('shows the image', () => {
    render(
      <ImageWithFallback
        src="https://example.com/crew-9.jpg"
        alt="Crew-9 launch"
        fallback="No photo"
      />,
    );

    expect(screen.getByRole('img', { name: 'Crew-9 launch' })).toHaveAttribute(
      'src',
      'https://example.com/crew-9.jpg',
    );
  });

  it('shows the fallback when there is no image', () => {
    render(
      <ImageWithFallback src={null} alt="Crew-9 launch" fallback="No photo" />,
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('No photo')).toBeInTheDocument();
  });

  it('shows the fallback when the image fails to load', () => {
    render(
      <ImageWithFallback
        src="https://example.com/broken.jpg"
        alt="Crew-9 launch"
        fallback="No photo"
      />,
    );

    fireEvent.error(screen.getByRole('img', { name: 'Crew-9 launch' }));

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('No photo')).toBeInTheDocument();
  });
});
