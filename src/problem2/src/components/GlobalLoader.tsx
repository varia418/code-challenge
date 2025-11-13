import { Loader2 } from "lucide-react";

const GlobalLoader = () => {
	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/75">
			<Loader2 className="h-16 w-16 animate-spin text-purple-400" />
		</div>
	);
};

export default GlobalLoader;
