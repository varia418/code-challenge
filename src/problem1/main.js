var sum_to_n_a = function (n) {
	if (n <= 0) {
		return 0;
	}

	let sum = 0;
	for (let i = 1; i <= n; i++) {
		sum += i;
	}

	return sum;
};

var sum_to_n_b = function (n) {
	if (n <= 0) {
		return 0;
	}

    return n + sum_to_n_b(n - 1);
};

var sum_to_n_c = function (n) {
	if (n <= 0) {
		return 0;
	}

    return (n * (n + 1)) / 2;
};

const input = 9;
console.log(sum_to_n_a(input));
console.log(sum_to_n_b(input));
console.log(sum_to_n_c(input));