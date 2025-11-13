"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
} from "@/components/ui/command";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";

interface ComboboxProps {
	items: { value: string; label: string; icon?: React.ReactNode }[];
	value: string;
	onChange: (value: string) => void;
	commandClassName?: string;
	triggerClassName?: string;
	commandItemClassName?: string;
	commandInputWrapperClassName?: string;
}

export default function Combobox({
	items,
	value,
	onChange,
	commandClassName,
	triggerClassName,
	commandItemClassName,
	commandInputWrapperClassName,
}: ComboboxProps) {
	const [open, setOpen] = React.useState(false);
	const selectedItem = items.find((item) => item.value === value);

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					variant="outline"
					role="combobox"
					aria-expanded={open}
					className={cn("w-[200px] justify-between", triggerClassName)}
				>
					{selectedItem && selectedItem?.icon}
					{selectedItem ? selectedItem.label : "Select item..."}
					<ChevronsUpDown className="opacity-50" />
				</Button>
			</PopoverTrigger>
			<PopoverContent className="w-[200px] p-0 border-purple-500">
				<Command className={commandClassName}>
					<CommandInput
						placeholder="Search item..."
						className="h-9"
						wrapperClassName={commandInputWrapperClassName}
					/>
					<CommandList>
						<CommandEmpty>No items found.</CommandEmpty>
						<CommandGroup>
							{items.map((item) => (
								<CommandItem
									key={item.value}
									value={item.value}
									onSelect={(currentValue) => {
										onChange(currentValue);
										setOpen(false);
									}}
									className={commandItemClassName}
								>
									{item.icon}
									{item.label}
									<Check
										className={cn(
											"ml-auto",
											value === item.value
												? "opacity-100"
												: "opacity-0"
										)}
									/>
								</CommandItem>
							))}
						</CommandGroup>
					</CommandList>
				</Command>
			</PopoverContent>
		</Popover>
	);
}
