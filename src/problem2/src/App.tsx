import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select } from "@radix-ui/react-select";
import {
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "./components/ui/select";
import { useEffect, useMemo, useState } from "react";
import { ArrowDownUp } from "lucide-react";

const formSchema = z.object({
	sourceToken: z.string().min(1),
	sourceAmount: z.number().min(0),
	destinationToken: z.string().min(1),
	destinationAmount: z.number().min(0),
});

interface TokenPrice {
	currency: string;
	price: number;
	date: Date;
}

function App() {
	const [tokenPrices, setTokenPrices] = useState<TokenPrice[]>([]);
	const tokens = useMemo(
		() => tokenPrices.map((tp) => tp.currency),
		[tokenPrices]
	);

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			sourceAmount: 0,
			destinationAmount: 0,
            sourceToken: "ETH",
            destinationToken: "USD",
		},
	});

	const { watch, reset, setValue } = form;
	const { sourceAmount, sourceToken, destinationToken } = watch();

	function onSubmit(values: z.infer<typeof formSchema>) {
		console.log("🚀 ~ onSubmit ~ values:", values);
		reset({
			...values,
			sourceAmount: 0,
			destinationAmount: 0,
		});
	}

	function swapCurrencies() {
		const currentSourceToken = form.getValues("sourceToken");
		const currentDestinationToken = form.getValues("destinationToken");
		form.setValue("sourceToken", currentDestinationToken);
		form.setValue("destinationToken", currentSourceToken);
	}

	useEffect(() => {
		async function fetchTokenPrices() {
			try {
				const response = await fetch(
					"https://interview.switcheo.com/prices.json"
				);
				const data = await response.json();

				// deduplicate tokens, keep latest by date
				const deduped: { [key: string]: TokenPrice } = {};
				data.forEach((tp: TokenPrice) => {
					if (
						!deduped[tp.currency] ||
						new Date(tp.date) > new Date(deduped[tp.currency].date)
					) {
						deduped[tp.currency] = tp;
					}
				});

				const uniqueData = Object.values(deduped);
				setTokenPrices(uniqueData);
			} catch (error) {
				console.error("Error fetching token prices:", error);
			}
		}

		fetchTokenPrices();
	}, []);

	useEffect(() => {
		const sourcePrice = tokenPrices.find(
			(tp) => tp.currency === sourceToken
		)?.price;
		const destinationPrice = tokenPrices.find(
			(tp) => tp.currency === destinationToken
		)?.price;
		const convertedAmount =
			sourcePrice && destinationPrice
				? (sourceAmount * sourcePrice) / destinationPrice
				: 0;

		setValue("destinationAmount", convertedAmount);
	}, [setValue, sourceAmount, sourceToken, destinationToken, tokenPrices]);

	return (
		<div className="container mx-auto bg-slate-500 flex flex-col items-center min-h-screen p-4">
			<h1 className="text-2xl font-bold mb-4">Token Swap</h1>
			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex flex-col gap-4 w-full max-w-md bg-white p-6 rounded-lg shadow-lg"
				>
					<div className="w-full">
						<FormLabel>From</FormLabel>
						<div className="flex gap-2 mt-2">
							<FormField
								control={form.control}
								name="sourceAmount"
								render={({ field }) => (
									<FormItem className="flex-1">
										<FormControl>
											<Input
												type="number"
												{...field}
												onChange={(e) => {
													field.onChange(
														e.target.valueAsNumber
													);
												}}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="sourceToken"
								render={({ field }) => (
									<FormItem>
										<FormControl>
											<Select
												onValueChange={(e) => {
													field.onChange(e);
												}}
												value={field.value}
											>
												<SelectTrigger className="w-[100px]">
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													{tokens.map((token) => (
														<SelectItem
															key={token}
															value={token}
														>
															{token}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</div>
					<Button variant="outline" type="button" className="self-center" onClick={swapCurrencies}>
						<ArrowDownUp />
					</Button>
					<div>
						<FormLabel>To</FormLabel>
						<div className="flex gap-2 mt-2">
							<FormField
								control={form.control}
								name="destinationAmount"
								render={({ field }) => (
									<FormItem className="flex-1">
										<FormControl>
											<Input type="number" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
							<FormField
								control={form.control}
								name="destinationToken"
								render={({ field }) => (
									<FormItem>
										<FormControl>
											<Select
												onValueChange={(e) => {
													field.onChange(e);
												}}
												value={field.value}
											>
												<SelectTrigger className="w-[100px]">
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													{tokens.map((token) => (
														<SelectItem
															key={token}
															value={token}
														>
															{token}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</div>
					<Button type="submit">Confirm Swap</Button>
				</form>
			</Form>
		</div>
	);
}

export default App;
