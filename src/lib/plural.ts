/** "1 skill", "2 skills". Pass the plural when it is not just the word plus "s". */
export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
