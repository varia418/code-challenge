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

const formSchema = z.object({
	sourceToken: z.string().min(1, "Please select a token").max(4),
	sourceAmount: z.number().min(0.0001),
	destinationToken: z.string().min(1, "Please select a token").max(4),
	destinationAmount: z.number().min(0.0001),
});

function App() {
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: {
			sourceToken: "ETH",
			destinationToken: "DAI",
			sourceAmount: 0,
			destinationAmount: 0,
		},
	});

	function onSubmit(values: z.infer<typeof formSchema>) {
		console.log(values);
	}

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
												onChange={(e) =>
													field.onChange(e.target.valueAsNumber)
												}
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
												onValueChange={field.onChange}
												value={field.value}
											>
												<SelectTrigger className="w-[100px]">
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="ETH">
														ETH
													</SelectItem>
													<SelectItem value="DAI">
														DAI
													</SelectItem>
													<SelectItem value="USDC">
														USDC
													</SelectItem>
												</SelectContent>
											</Select>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</div>
					<div>
						<FormLabel>To</FormLabel>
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
												onChange={(e) =>
													field.onChange(e.target.valueAsNumber)
												}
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
											<Select
												onValueChange={field.onChange}
												value={field.value}
											>
												<SelectTrigger className="w-[100px]">
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="ETH">
														ETH
													</SelectItem>
													<SelectItem value="DAI">
														DAI
													</SelectItem>
													<SelectItem value="USDC">
														USDC
													</SelectItem>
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
