interface WalletBalance {
	currency: string;
	amount: number;
}

interface Props extends BoxProps {}

const prioritiesMap: Record<string, number | undefined> = {
	Osmosis: 100,
	Ethereum: 50,
	Arbitrum: 30,
	Zilliqa: 20,
	Neo: 20,
};

const WalletPage = (props: Props) => {
	const balances = useWalletBalances();
	const prices = usePrices();

	const sortedBalances = useMemo(() => {
		return balances
			.filter((balance: WalletBalance) => {
				const balancePriority = prioritiesMap[balance.currency];
				if (balancePriority !== undefined && balance.amount >= 0) {
					return true;
				}
				return false;
			})
			.sort((lhs: WalletBalance, rhs: WalletBalance) => {
				const leftPriority = prioritiesMap[lhs.currency] ?? -Infinity;
				const rightPriority = prioritiesMap[rhs.currency] ?? -Infinity; 
				return rightPriority - leftPriority;
			});
	}, [balances]);

	const rows = sortedBalances.map((balance: WalletBalance) => {
		const usdValue = prices[balance.currency] * balance.amount;
		const formattedAmount = balance.amount.toFixed();
		// I assume balance.currency is unique in the list
		return (
			<WalletRow
				className={classes.row}
				key={balance.currency}
				amount={balance.amount}
				usdValue={usdValue}
				formattedAmount={formattedAmount}
			/>
		);
	});

	return <div {...props}>{rows}</div>;
};
