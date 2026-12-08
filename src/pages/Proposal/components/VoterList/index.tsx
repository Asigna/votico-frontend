import React from 'react';

import { Voter } from '@pages/utils/types';
import { Text } from '@kit';
import { getShortAddress } from '@utils';
import { Avatar } from '@components';

type VoterListProps = {
  voterList: Voter[];
  isBitcredit?: boolean;
};

const formatPower = (power: number) =>
  power > 0 && power < 0.01 ? '< 0.01' : (Math.floor(power * 100) / 100).toFixed(2);

// A Bitcredit vote's power after the cap as a share of all the power in the list, so the column adds up to 100%.
const formatShare = (power: string | undefined, totalPower: number) => {
  if (power === undefined || totalPower <= 0) return '-';
  const percent = (100 * Number(power)) / totalPower;
  return percent > 0 && percent < 0.01 ? '< 0.01%' : `${percent.toFixed(2)}%`;
};

const formatTokens = (tokens?: string) =>
  tokens === undefined ? '-' : Number(tokens).toLocaleString('en-US', { maximumFractionDigits: 2 });

export const VoterList: React.FC<VoterListProps> = React.memo((props) => {
  const { voterList, isBitcredit = false } = props;
  const totalPower = Array.isArray(voterList)
    ? voterList.reduce((sum, voter) => sum + Number(voter.finalVotingPower ?? 0), 0)
    : 0;

  return (
    <div className="px-16 sm:px-24 p-24 bg-white-3 border-[.5px] border-white-10 rounded-[12rem] mt-16 sm:mt-32">
      <Text
        message={`Votes (${voterList?.length || 0})`}
        size="s22"
        sizeSm="s18"
        font="titillium"
      />
      {Array.isArray(voterList) && voterList.length > 0 && (
        <table className="w-full mt-12">
          <thead>
            <tr>
              <Text
                tag="th"
                size="m14"
                message="Wallet address"
                color="regular"
                className="py-12 text-left align-bottom"
              />
              {isBitcredit && (
                <Text
                  tag="th"
                  size="m14"
                  message="Tokens"
                  color="regular"
                  className="py-12 pl-8 sm:pl-12 text-right align-bottom"
                />
              )}
              <Text
                tag="th"
                size="m14"
                message="Voting power"
                color="regular"
                className="py-12 pl-8 sm:pl-12 text-right align-bottom"
              />
              <Text
                tag="th"
                size="m14"
                message="Votes"
                color="regular"
                className="py-12 pl-8 sm:pl-12 text-right align-bottom"
              />
            </tr>
          </thead>
          <tbody>
            {voterList.map((voter) => {
              const answers = voter.answers
                .filter((answer) => Number(answer.votingPower) > 0)
                .reduce(
                  (acc, item) => {
                    if (acc.decision) {
                      acc.decision += `,\r\n ${item.key}`;
                    } else {
                      acc.decision = item.key;
                    }
                    acc.votingPower = (acc.votingPower || 0) + Number(item.votingPower);
                    return acc;
                  },
                  { decision: '', votingPower: 0 }
                );

              return (
                <tr key={voter.userAddress}>
                  <td className="py-12">
                    <div className="flex items-center">
                      <span className="hidden sm:flex">
                        <Avatar uniqueString={voter.userAddress} src={voter.image} size={24} />
                      </span>
                      <Text
                        size="m14"
                        message={getShortAddress(voter.userAddress)}
                        className="sm:ml-12 whitespace-nowrap"
                      />
                    </div>
                  </td>
                  {isBitcredit && (
                    <Text
                      tag="td"
                      size="m14"
                      message={formatTokens(voter.tokens)}
                      className="py-12 pl-8 sm:pl-12 text-right tabular-nums"
                    />
                  )}
                  <Text
                    tag="td"
                    size="m14"
                    message={
                      isBitcredit
                        ? formatShare(voter.finalVotingPower, totalPower)
                        : formatPower(answers.votingPower)
                    }
                    className="py-12 pl-8 sm:pl-12 text-right tabular-nums"
                  />
                  <Text
                    tag="td"
                    size="m14"
                    message={
                      isBitcredit && answers.decision === 'Abstain' ? 'Neutral' : answers.decision
                    }
                    className="py-12 pl-8 sm:pl-12 text-right whitespace-pre-line break-words"
                  />
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
});
