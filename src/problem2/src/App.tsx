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
import { useCallback, useEffect, useState } from "react";
import { ArrowDownUp } from "lucide-react";
import Combobox from "./components/Combobox";
import GlobalLoader from "./components/GlobalLoader";
import { toast } from "sonner";

const formSchema = z.object({
	sourceToken: z.string().min(1),
	sourceAmount: z.number().positive(),
	destinationToken: z.string().min(1),
	destinationAmount: z.number().positive(),
});

interface TokenPrice {
	currency: string;
	price: number;
	date: Date;
}

function App() {
	const [tokenPrices, setTokenPrices] = useState<TokenPrice[]>([]);
	const [lastEditedField, setLastEditedField] = useState<
		"source" | "destination" | null
	>(null);
	const [loading, setLoading] = useState(false);

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			sourceAmount: 0,
			destinationAmount: 0,
			sourceToken: "",
			destinationToken: "",
		},
	});

	const { watch, reset, setValue } = form;
	const { sourceAmount, sourceToken, destinationAmount, destinationToken } =
		watch();

	function onSubmit(values: z.infer<typeof formSchema>) {
		console.log("🚀 ~ onSubmit ~ values:", values);
		toast.success("Swap confirmed!");
		reset({
			...values,
			sourceAmount: 0,
			destinationAmount: 0,
		});
	}

	function swapCurrencies() {
		reset({
			sourceToken: destinationToken,
			destinationToken: sourceToken,
			sourceAmount: destinationAmount,
			destinationAmount: sourceAmount,
		});

		if (lastEditedField) {
			setLastEditedField(
				lastEditedField === "source" ? "destination" : "source"
			);
		}
	}

	const convertPrice = useCallback(
		(amount: number, fromToken: string, toToken: string) => {
			const fromPrice = tokenPrices.find(
				(tp) => tp.currency === fromToken
			)?.price;
			const toPrice = tokenPrices.find(
				(tp) => tp.currency === toToken
			)?.price;
			if (fromPrice && toPrice) {
				return (amount * fromPrice) / toPrice;
			}
			return 0;
		},
		[tokenPrices]
	);

	useEffect(() => {
		async function fetchTokenPrices() {
			try {
				setLoading(true);
				await new Promise((resolve) => setTimeout(resolve, 1000)); // simulate network delay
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
				setValue("sourceToken", uniqueData[0]?.currency);
				setValue("destinationToken", uniqueData[1]?.currency);
			} catch (error) {
				console.error("Error fetching token prices:", error);
			} finally {
				setLoading(false);
			}
		}

		fetchTokenPrices();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	useEffect(() => {
		if (lastEditedField === "source") {
			setValue(
				"destinationAmount",
				convertPrice(sourceAmount, sourceToken, destinationToken),
				{
					shouldValidate: true,
				}
			);
		} else if (lastEditedField === "destination") {
			setValue(
				"sourceAmount",
				convertPrice(destinationAmount, destinationToken, sourceToken),
				{
					shouldValidate: true,
				}
			);
		}
	}, [
		lastEditedField,
		sourceAmount,
		sourceToken,
		destinationAmount,
		destinationToken,
		convertPrice,
		setValue,
	]);

	return (
		<main className="text-foreground flex flex-col items-center justify-center min-h-screen p-4 bg-gray-900">
			<h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-linear-to-r from-purple-400 to-pink-600 mb-8">
				Token Swap
			</h1>
			<Form {...form}>
				<form
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex flex-col gap-4 w-full bg-gray-800 max-w-md rounded-xl shadow-2xl p-8 border border-purple-500"
				>
					<div className="w-full">
						<FormLabel className="text-lg font-semibold text-gray-200">
							From
						</FormLabel>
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
													setLastEditedField(
														"source"
													);
												}}
												className="border-purple-500 focus-visible:border-purple-500 focus-visible:ring-purple-500 text-white"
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
											<Combobox
												items={tokenPrices.map(
													(tp) => ({
														label: tp.currency,
														value: tp.currency,
														icon: (
															<img
																src={`/tokens/${tp.currency}.svg`}
																alt=""
																width={16}
																height={16}
															/>
														),
													})
												)}
												value={field.value}
												onChange={field.onChange}
												commandClassName="bg-gray-700 text-gray-200"
												triggerClassName="bg-gray-800 text-gray-200 border-purple-500 hover:bg-gray-700 hover:text-gray-200"
												commandItemClassName="data-[selected=true]:bg-gray-600 data-[selected=true]:text-gray-50 hover:bg-gray-600"
												commandInputWrapperClassName="border-purple-500"
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</div>
					<Button
						variant="outline"
						type="button"
						className="self-center transition-all duration-300 ease-in-out transform hover:rotate-180 rounded-full w-12 h-12 flex items-center justify-center bg-gray-700 text-white border-purple-500 hover:bg-gray-600 hover:text-white"
						size="icon"
						onClick={swapCurrencies}
					>
						<ArrowDownUp />
					</Button>
					<div>
						<FormLabel className="text-lg font-semibold text-gray-200">
							To
						</FormLabel>
						<div className="flex gap-2 mt-2">
							<FormField
								control={form.control}
								name="destinationAmount"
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
													setLastEditedField(
														"destination"
													);
												}}
												className="border-purple-500 focus-visible:border-purple-500 focus-visible:ring-purple-500 text-white"
											/>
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
											<Combobox
												items={tokenPrices.map(
													(tp) => ({
														label: tp.currency,
														value: tp.currency,
														icon: (
															<img
																src={`/tokens/${tp.currency}.svg`}
																alt=""
																width={16}
																height={16}
															/>
														),
													})
												)}
												value={field.value}
												onChange={field.onChange}
												commandClassName="bg-gray-700 text-gray-200"
												triggerClassName="bg-gray-800 text-gray-200 border-purple-500 hover:bg-gray-700 hover:text-gray-200"
												commandItemClassName="data-[selected=true]:bg-gray-600 data-[selected=true]:text-gray-50 hover:bg-gray-600"
												commandInputWrapperClassName="border-purple-500"
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</div>
					<Button
						type="submit"
						className="w-full bg-linear-to-r from-purple-400 to-pink-600 hover:from-purple-500 hover:to-pink-700 text-white py-3 font-semibold transition-all duration-300 rounded-lg text-lg"
					>
						Confirm Swap
					</Button>
				</form>
			</Form>
			{loading && <GlobalLoader />}
		</main>
	);
}

export default App;
