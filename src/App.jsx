import React, { useState, useRef, useEffect } from "react";
import Tesseract from "tesseract.js";
import "./App.css"; // Assuming you have some basic styles

export default function App() {
	const [ticketNumbers, setTicketNumbers] = useState([]);
	const [calledNumbers, setCalledNumbers] = useState([]);
	const [status, setStatus] = useState("");
	const [listening, setListening] = useState(false);

	const fileInputRef = useRef();
	const recognitionRef = useRef(null);

	// Initialize Speech Recognition
	useEffect(() => {
		if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
			const SpeechRecognition =
				window.SpeechRecognition || window.webkitSpeechRecognition;
			const recognition = new SpeechRecognition();
			recognition.lang = "en-US";
			recognition.continuous = true;
			recognition.interimResults = false;

			recognition.onresult = (event) => {
				const transcript =
					event.results[event.results.length - 1][0].transcript.trim();
				const num = parseInt(transcript);
				if (!isNaN(num)) {
					addCalledNumber(num);
				}
			};

			recognitionRef.current = recognition;
		}
	}, []);

	// Start listening for numbers
	const startListening = () => {
		if (recognitionRef.current) {
			recognitionRef.current.start();
			setListening(true);
			setStatus("Listening for numbers...");
		}
	};

	const stopListening = () => {
		if (recognitionRef.current) {
			recognitionRef.current.stop();
			setListening(false);
			setStatus("Stopped listening.");
		}
	};

	// Step 1: Upload Ticket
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

	// Add called number
	const addCalledNumber = (num) => {
		if (!calledNumbers.includes(num)) {
			const newList = [...calledNumbers, num];
			setCalledNumbers(newList);
			checkWinningConditions(newList);
		}
	};

	// Check winning conditions
	const checkWinningConditions = (called) => {
		const matched = ticketNumbers.filter((n) => called.includes(n));

		if (matched.length >= 5 && status !== "First 5!") {
			setStatus("First 5!");
		}

		const rows = [
			ticketNumbers.slice(0, 9),
			ticketNumbers.slice(9, 18),
			ticketNumbers.slice(18, 27),
		];
		const anyLine = rows.some(
			(row) => row.length > 0 && row.every((n) => called.includes(n))
		);
		if (anyLine && status !== "Any Line!") {
			setStatus("Any Line!");
		}

		if (matched.length === ticketNumbers.length) {
			setStatus("Full House!");
		}
	};

	return (
		<div className="min-h-screen bg-pink-50 p-4 text-center">
			<h1 className="text-4xl font-extrabold text-pink-600 mb-4">
				💖 Housie Game 💖
			</h1>
			<p className="mb-2 text-lg font-medium">{status}</p>

			{/* Upload Ticket */}
			<input
				type="file"
				accept="image/*"
				capture="environment"
				ref={fileInputRef}
				onChange={handleFileChange}
				className="mb-4"
			/>

			{/* Start/Stop Voice */}
			<div className="mb-4">
				{!listening ? (
					<button
						onClick={startListening}
						className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded mr-2"
					>
						🎤 Start Listening
					</button>
				) : (
					<button
						onClick={stopListening}
						className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
					>
						⏹ Stop Listening
					</button>
				)}
			</div>

			{/* Ticket Numbers */}
			{ticketNumbers.length > 0 && (
				<div className="inline-grid grid-cols-9 gap-2 bg-white p-4 rounded-xl shadow-lg">
					{ticketNumbers.map((num, i) => (
						<div
							key={i}
							className={`w-12 h-12 flex items-center justify-center border rounded-lg font-bold text-lg ${
								calledNumbers.includes(num)
									? "bg-green-400 text-white"
									: "bg-pink-100 text-pink-800"
							}`}
						>
							{num}
						</div>
					))}
				</div>
			)}
		</div>
	);
}
