import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Strategy } from '@pages/utils/types';

import { StrategyItem } from '.';

const asset: Strategy['asset'] = { type: 'BRC_20', assetId: 'e-iou', metadata: {} };

describe('StrategyItem', () => {
  afterEach(cleanup);

  it('shows the 20% voting power cap per wallet on a Bitcredit strategy', () => {
    render(<StrategyItem strategy={{ strategy: 'BITCREDIT', weight: 1, asset }} />);

    expect(screen.getByText('Voting power cap').parentElement?.textContent).toBe(
      'Voting power cap20% per wallet'
    );
  });

  it('shows no cap on other strategies', () => {
    render(<StrategyItem strategy={{ strategy: 'WEIGHTED', weight: 1, asset }} />);

    expect(screen.queryByText('Voting power cap')).toBeNull();
  });
});
