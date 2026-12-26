/** The words beside the film. Scene n of Film.tsx belongs to steps[n]. */
export const steps = [
	{
		title: "The question is cut into tokens",
		text: "A token is a word or a piece of a word, and each one has a number. This question is 12 tokens for OpenAI's o200k tokenizer. Limits and cost are counted in tokens.",
	},
	{
		title: "Your app searches by meaning",
		text: "The question becomes a list of numbers. Your app finds the pieces of your documents with the closest numbers. This is the search half of RAG.",
	},
	{
		title: "Everything goes into the context window",
		text: "Your rules, the pieces it found and the question go on one page. This is all the model can see. It has no other memory of your files.",
	},
	{
		title: "The model picks the next token",
		text: "It gives every possible next token a chance, picks one, and repeats. Temperature decides how often it takes a less likely one.",
	},
	{
		title: "The answer comes back with its source",
		text: "Your code shows where the answer came from. If the documents don't have it, a good app says \"I don't know\".",
	},
];
