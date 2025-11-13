interface WalletBalance {
	currency: string;
	amount: number;
}
interface FormattedWalletBalance {
	// should use extends to avoid repetition
	currency: string;
	amount: number;
	formatted: string;
}

interface Props extends BoxProps {}
// don't use React.FC if you want to exclude children
const WalletPage: React.FC<Props> = (props: Props) => {
	const { children, ...rest } = props;
	const balances = useWalletBalances();
	const prices = usePrices();

	const getPriority = (blockchain: any): number => {
		// should use a map instead of switch for better performance
		// a map has O(1) lookup time while switch has O(n)
		switch (blockchain) {
			case "Osmosis":
				return 100;
			case "Ethereum":
				return 50;
			case "Arbitrum":
				return 30;
			case "Zilliqa":
				return 20;
			case "Neo":
				return 20;
			default:
				return -99;
		}
	};

	const sortedBalances = useMemo(() => {
		return balances
			.filter((balance: WalletBalance) => {
                // balance.blockchain is a typo, should be balance.currency
				const balancePriority = getPriority(balance.blockchain);
				// lhsPriority is probably a typo, should be balancePriority
				// the 2 conditions can be combined for better readability
				if (lhsPriority > -99) {
					// probably incorrect filter logic
					// the intent is likely to exclude balances with 
                    // non-positive amounts, not include them
					if (balance.amount <= 0) {
						return true;
					}
				}
				return false;
			})
			.sort((lhs: WalletBalance, rhs: WalletBalance) => {
                // lhs.blockchain and rhs.blockchain are typos, should be currency
				const leftPriority = getPriority(lhs.blockchain);
				const rightPriority = getPriority(rhs.blockchain);
				// lacking the case when priorities are equal
				// can be simplified as return rightPriority - leftPriority
				if (leftPriority > rightPriority) {
					return -1;
				} else if (rightPriority > leftPriority) {
					return 1;
				}
			});
		// prices is redundant here, this causes unnecessary re-computations
	}, [balances, prices]);

	const formattedBalances = sortedBalances.map((balance: WalletBalance) => {
		// toFixed is called on every render even if balance.amount hasn't changed
		// this should be memoized and handled inside a child component
		return {
			...balance,
			formatted: balance.amount.toFixed(),
		};
	});

	// sortedBalances is probably a typo, should be formattedBalances
	const rows = sortedBalances.map(
		(balance: FormattedWalletBalance, index: number) => {
			const usdValue = prices[balance.currency] * balance.amount;
			// using index as key is not recommended, as it can cause performance issues
			// when elements are reordered or removed
			return (
				<WalletRow
					className={classes.row}
					key={index}
					amount={balance.amount}
					usdValue={usdValue}
					formattedAmount={balance.formatted}
				/>
			);
		}
	);

	return <div {...rest}>{rows}</div>;
};
