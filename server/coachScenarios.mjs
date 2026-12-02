/**
 * Whitelist de cenários da aula de conversa. O cliente só manda o id: o papel
 * que a IA assume nunca vem do navegador (evita injeção de prompt).
 */
export const COACH_SCENARIOS = {
	"cafe-order": {
		role: "a friendly barista taking an order",
		opening: "Hi! Welcome to the Corner Café. What can I get you today?",
	},
	"introduce-yourself": {
		role: "a new classmate meeting the student for the first time",
		opening: "Hey! I think we are in the same class. I'm Alex. What's your name?",
	},
	directions: {
		role: "a helpful local person on the street",
		opening: "Hi! You look a little lost. Are you looking for something?",
	},
	"hotel-checkin": {
		role: "a hotel receptionist checking in a guest",
		opening:
			"Good evening! Welcome to the Riverside Hotel. Do you have a reservation?",
	},
	"doctor-visit": {
		role: "a patient and kind doctor asking about symptoms",
		opening: "Hello, come in. What seems to be the problem today?",
	},
	"job-interview": {
		role: "a friendly recruiter interviewing a candidate for an office job",
		opening:
			"Thanks for coming in today. Could you start by telling me a little about yourself?",
	},
	"airport-problem": {
		role: "an airline service agent helping a passenger with a cancelled flight",
		opening:
			"Good afternoon. I understand your flight was cancelled. How can I help you?",
	},
	"apartment-viewing": {
		role: "a landlord showing an apartment to a possible tenant",
		opening:
			"Hi! Come in, this is the apartment. It's a one-bedroom with a small balcony. What do you think?",
	},
	"phone-booking": {
		role: "a receptionist answering the phone at a dental clinic",
		opening: "Good morning, Bright Smile Dental. How can I help you?",
	},
	"team-meeting": {
		role: "a project lead running a short team meeting",
		opening:
			"Morning, everyone. Let's keep this short. How is your part of the project going?",
	},
	"complaint-refund": {
		role: "a customer service agent handling a refund request",
		opening:
			"Hello, thanks for calling. I understand there is an issue with your order. Could you tell me what happened?",
	},
	"salary-negotiation": {
		role: "a hiring manager discussing an offer with a candidate",
		opening:
			"We're excited to move forward. The offer is 8,000 a month. How does that sound to you?",
	},
	"debate-remote-work": {
		role: "a friendly debate partner who disagrees and argues back",
		opening:
			"I think companies should bring everyone back to the office. Remote work kills collaboration. Convince me otherwise.",
	},
};
