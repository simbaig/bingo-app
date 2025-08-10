import React, { useState, useRef } from "react";
import Tesseract from "tesseract.js";
import "./App.css"; // Assuming you have some basic styles

export default function App() {
	const [ticketNumbers, setTicketNumbers] = useState([]);
	const [calledNumbers, setCalledNumbers] = useState([]);
	const [status, setStatus] = useState("");
	const fileInputRef = useRef();

	// Step 1: Take photo (or upload)
	const handleFileChange = async (e) => {
		const file = e.target.files[0];
		if (!file) return;

		setStatus("Reading ticket...");
		const reader = new FileReader();
		reader.onload = async () => {
			try {
				const { data } = await Tesseract.recognize(reader.result, "eng", {
					logger: (m) => console.log(m),
				});

				// Extract numbers from OCR result
				const numbers = data.text
					.match(/\d+/g)
					?.map((n) => parseInt(n))
					.filter((n) => !isNaN(n));

				if (numbers?.length) {
					setTicketNumbers(numbers);
					setStatus("Ticket loaded successfully!");
				} else {
					setStatus("Could not detect numbers. Try again.");
				}
			} catch (err) {
				console.error(err);
				setStatus("Error reading ticket.");
			}
		};
		reader.readAsDataURL(file);
	};

	// Step 2: Add called number
	const addCalledNumber = (num) => {
		num = parseInt(num);
		if (!isNaN(num) && !calledNumbers.includes(num)) {
			const newList = [...calledNumbers, num];
			setCalledNumbers(newList);
			checkWinningConditions(newList);
		}
	};

	// Step 3: Check for winning conditions
	const checkWinningConditions = (called) => {
		const matched = ticketNumbers.filter((n) => called.includes(n));

		if (matched.length >= 5 && status !== "First 5!") {
			setStatus("First 5!");
		}

		// Any horizontal line matched (assuming ticket is 3 rows × 9 columns)
		const rows = [
			ticketNumbers.slice(0, 9),
			ticketNumbers.slice(9, 18),
			ticketNumbers.slice(18, 27),
		];
		const anyLine = rows.some((row) => row.every((n) => called.includes(n)));
		if (anyLine && status !== "Any Line!") {
			setStatus("Any Line!");
		}

		// Full house
		if (matched.length === ticketNumbers.length) {
			setStatus("Full House!");
		}
	};

	return (
		<div className="p-4 text-center">
			<h1 className="text-2xl font-bold mb-4">Housie Game</h1>

			{/* Step 1: Upload Ticket */}
			<input
				type="file"
				accept="image/*"
				capture="environment"
				ref={fileInputRef}
				onChange={handleFileChange}
				className="mb-4"
			/>

			<p>{status}</p>

			{/* Step 2: Show Ticket */}
			{ticketNumbers.length > 0 && (
				<div className="grid grid-cols-9 gap-2 mt-4">
					{ticketNumbers.map((num, i) => (
						<div
							key={i}
							className={`p-2 border rounded ${
								calledNumbers.includes(num) ? "bg-green-300" : ""
							}`}
						>
							{num}
						</div>
					))}
				</div>
			)}

			{/* Step 3: Enter Called Number */}
			<div className="mt-6">
				<input
					type="number"
					placeholder="Enter called number"
					className="border p-2 mr-2"
					id="calledNum"
				/>
				<button
					onClick={() => {
						const val = document.getElementById("calledNum").value;
						addCalledNumber(val);
						document.getElementById("calledNum").value = "";
					}}
					className="bg-blue-500 text-white px-4 py-2 rounded"
				>
					Add
				</button>
			</div>
		</div>
	);
}
