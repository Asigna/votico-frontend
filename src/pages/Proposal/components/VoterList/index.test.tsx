import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { Voter } from '@pages/utils/types';

import { VoterList } from '.';

// The votes on Bitcredit proposal 6b0ea03f523b07ee6054995d as the votes endpoint returns them:
// address, tokens, power after the cap, option, power the vote was cast with.
const proposalVotes: Voter[] = [
  [
    'bc1phazztsa3heyhatnk89yd2ql8vw4tyewsppwknm78sdhnsn7evlas0rwy3j',
    '10694908',
    '2.19108657922024425041',
    'For',
    '2.0654',
  ],
  [
    'bc1qmk900gwx2uqjrkyc7p9kk3t4pxjjr955md8j0n',
    '353033',
    '1.44979377129047101575',
    'For',
    '0.0682',
  ],
  [
    'bc1ppgssh3ht690cefjdh8afk5kr8adq4z4dmzfu9nhrpdhnfw5y526s69xmyj',
    '1034578',
    '2.19108657922024425041',
    'For',
    '0.1998',
  ],
  [
    'bc1qhymyln55jc3j0t9gdpdgxqrpc8lm0zdeh06vwu',
    '293585',
    '1.2056598231448984582',
    'For',
    '0.0567',
  ],
  [
    'bc1p7dm4h76ezv0wyqw2kqefgrd2v7nmc0mvfukrplmqzj0dhf0a35qspxn6tz',
    '65304',
    '0.26818266972309364401',
    'For',
    '0.0126',
  ],
  [
    'bc1pnce8df6kagdgqhrs8n8xxwsu3rd6pdnhdd835va24xkwyu869zjqzyle02',
    '43932310',
    '2.19108657922024425041',
    'Against',
    '8.4842',
  ],
  [
    'bc1qvfly8pwz3lv508lxhs60t034he6pv46vvxd4j7',
    '255162',
    '1.0478688345565971556',
    'For',
    '0.0493',
  ],
  [
    'bc1pu63gr3jsp746jl09njae64h0wdcvdj6xky9ah8dqcrhaxpzau48s0xfx7f',
    '100000',
    '0.41066805972542822719',
    'For',
    '0.0193',
  ],
].map(([userAddress, tokens, finalVotingPower, key, votingPower]) => ({
  name: '',
  image: '',
  userAddress,
  answers: [{ key, votingPower }],
  tokens,
  finalVotingPower,
}));
const against = proposalVotes[5];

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

  it("shows each Bitcredit voter's tokens, vote and share of the power after the cap, adding up to 100%", () => {
    render(<VoterList voterList={proposalVotes} isBitcredit />);

    const { columns, rows } = readTable();
    expect(columns).toEqual(['Wallet address', 'Tokens', 'Voting power', 'Votes']);
    expect(rows[5]).toEqual({
      'Wallet address': 'bc1pn...le02',
      Tokens: '43,932,310',
      'Voting power': '20.00%',
      Votes: 'Against',
    });
    const shares = rows.map((row) => row['Voting power']);
    expect(shares).toEqual([
      '20.00%',
      '13.23%',
      '20.00%',
      '11.01%',
      '2.45%',
      '20.00%',
      '9.56%',
      '3.75%',
    ]);
    expect(shares.reduce((sum, share) => sum + parseFloat(share ?? ''), 0)).toBeCloseTo(100);
  });

  it('shows a tiny Bitcredit share as under 0.01%', () => {
    const tiny = { ...proposalVotes[0], finalVotingPower: '0.00004' };
    render(<VoterList voterList={[against, tiny]} isBitcredit />);

    expect(readTable().rows.map((row) => row['Voting power'])).toEqual(['100.00%', '< 0.01%']);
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
    const small = {
      ...vote,
      userAddress: proposalVotes[4].userAddress,
      answers: [{ key: 'For', votingPower: '0.0089' }],
    };
    render(<VoterList voterList={[vote, small]} />);

    const { columns, rows } = readTable();
    expect(columns).toEqual(['Wallet address', 'Voting power', 'Votes']);
    expect(rows).toEqual([
      { 'Wallet address': 'bc1pn...le02', 'Voting power': '8.48', Votes: 'Against' },
      { 'Wallet address': 'bc1p7...n6tz', 'Voting power': '< 0.01', Votes: 'For' },
    ]);
  });
});
