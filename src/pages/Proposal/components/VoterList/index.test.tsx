import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Voter } from '@pages/utils/types';

import { VoterList } from '.';

// Three of the votes on Bitcredit proposal 6b0ea03f523b07ee6054995d, as the votes endpoint returns them.
const against: Voter = {
  name: '',
  image: '',
  userAddress: 'bc1pnce8df6kagdgqhrs8n8xxwsu3rd6pdnhdd835va24xkwyu869zjqzyle02',
  answers: [{ key: 'Against', votingPower: '8.484170217633710439' }],
  tokens: '43932310',
  finalVotingPower: '2.1910865792202442504',
};
const smallFor: Voter = {
  name: '',
  image: '',
  userAddress: 'bc1p7dm4h76ezv0wyqw2kqefgrd2v7nmc0mvfukrplmqzj0dhf0a35qspxn6tz',
  answers: [{ key: 'For', votingPower: '0.01261145275293632' }],
  tokens: '65304',
  finalVotingPower: '0.0089',
};
const evenFor: Voter = {
  name: '',
  image: '',
  userAddress: 'bc1qhymyln55jc3j0t9gdpdgxqrpc8lm0zdeh06vwu',
  answers: [{ key: 'For', votingPower: '0.056696884669711037' }],
  tokens: '293585',
  finalVotingPower: '1.2056598231448984582',
};

const readTable = () => {
  const [header, ...rows] = screen.getAllByRole('row');
  const columns = within(header)
    .getAllByRole('columnheader')
    .map((cell) => cell.textContent);
  return {
    columns,
    rows: rows.map((row) =>
      Object.fromEntries(
        within(row)
          .getAllByRole('cell')
          .map((cell, i) => [columns[i], cell.textContent])
      )
    ),
  };
};

describe('VoterList', () => {
  afterEach(cleanup);

  it('shows each Bitcredit voter with their tokens, their power after the cap and their vote', () => {
    render(<VoterList voterList={[against, smallFor, evenFor]} isBitcredit />);

    const { columns, rows } = readTable();
    expect(columns).toEqual(['Wallet address', 'Tokens', 'Voting power', 'Votes']);
    expect(rows).toEqual([
      {
        'Wallet address': 'bc1pn...le02',
        Tokens: '43,932,310',
        'Voting power': '2.19',
        Votes: 'Against',
      },
      {
        'Wallet address': 'bc1p7...n6tz',
        Tokens: '65,304',
        'Voting power': '< 0.01',
        Votes: 'For',
      },
      { 'Wallet address': 'bc1qh...6vwu', Tokens: '293,585', 'Voting power': '1.20', Votes: 'For' },
    ]);
  });

  it('shows a dash where a Bitcredit vote has no tokens or power to show', () => {
    const hidden = { ...against, answers: [], tokens: undefined, finalVotingPower: undefined };
    render(<VoterList voterList={[hidden]} isBitcredit />);

    expect(readTable().rows).toEqual([
      { 'Wallet address': 'bc1pn...le02', Tokens: '-', 'Voting power': '-', Votes: '' },
    ]);
  });

  it('calls a Bitcredit abstention neutral', () => {
    const abstain = { ...against, answers: [{ key: 'Abstain', votingPower: '1' }] };
    render(<VoterList voterList={[abstain]} isBitcredit />);

    expect(readTable().rows[0].Votes).toBe('Neutral');
  });

  it('keeps the voting power the vote was cast with for other projects', () => {
    const vote = { ...against, tokens: undefined, finalVotingPower: undefined };
    render(<VoterList voterList={[vote]} />);

    const { columns, rows } = readTable();
    expect(columns).toEqual(['Wallet address', 'Voting power', 'Votes']);
    expect(rows).toEqual([
      { 'Wallet address': 'bc1pn...le02', 'Voting power': '8.48', Votes: 'Against' },
    ]);
  });
});
