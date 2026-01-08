
import { Question, Resource } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 1,
    category: "Business Profile",
    text: "Short Business Description",
    type: "text",
    placeholder: "e.g., We are a marketing agency helping real estate agents..."
  },
  {
    id: 2,
    category: "Revenue",
    text: "What is your monthly revenue?",
    type: "single-choice",
    options: [
      { label: "Less than $10,000", value: 1 },
      { label: "$10,000 – $50,000", value: 2 },
      { label: "$50,000 – $100,000", value: 3 },
      { label: "More than $100,000", value: 4 },
    ]
  },
  {
    id: 3,
    category: "Content Engine",
    text: "How many hours per week do you spend manually brainstorming, writing, and scheduling social media posts?",
    type: "single-choice",
    options: [
      { label: "0-2 Hours", value: 90 },
      { label: "3-5 Hours", value: 60 },
      { label: "6-10 Hours", value: 40 },
      { label: "10+ Hours", value: 20 },
    ]
  },
  {
    id: 4,
    category: "Lead Outreach",
    text: "How much time do you spend manually finding, qualifying, and messaging new leads each week?",
    type: "single-choice",
    options: [
      { label: "Leads come to me (Ads/Content)", value: 90 },
      { label: "I send a few DMs here and there (< 2 Hours)", value: 70 },
      { label: "I spend half my day prospecting (5-10 Hours)", value: 40 },
      { label: "If I stop messaging, business dies (10+ Hours)", value: 10 },
    ]
  },
  {
    id: 5,
    category: "Onboarding",
    text: "Once a client says 'Yes', how much manual time and effort is required to fully onboard them?",
    type: "single-choice",
    options: [
      { label: "Zero (Automated)", value: 100 },
      { label: "30 mins", value: 80 },
      { label: "1-2 Hours", value: 50 },
      { label: "2+ Hours", value: 20 },
    ]
  },
  {
    id: 6,
    category: "Appointments",
    text: "How much time do you spend on booking appointments for your potential and current clients?",
    type: "single-choice",
    options: [
      { label: "Zero (Automated)", value: 100 },
      { label: "1-2 Hours", value: 70 },
      { label: "3-5 Hours", value: 40 },
      { label: "5+ Hours", value: 10 },
    ]
  },
  {
    id: 7,
    category: "Support",
    text: "How do you handle client questions between coaching sessions?",
    type: "single-choice",
    options: [
      { label: "AI Bot handles first", value: 100 },
      { label: "VA handles it", value: 80 },
      { label: "I reply (24h)", value: 50 },
      { label: "I reply instantly", value: 20 },
    ]
  },
  {
    id: 8,
    category: "Reminders",
    text: "How much time do you spend manually sending reminders to clients?",
    type: "single-choice",
    options: [
       { label: "Zero - It is fully automated.", value: 100 },
       { label: "Minimal - I send a few texts/emails (1-2 hours/week).", value: 80 },
       { label: "Moderate - I have to chase people often (3-5 hours/week).", value: 50 },
       { label: "Severe - I feel like a babysitter (5+ hours/week).", value: 20 },
    ]
  },
  {
    id: 9,
    category: "Payments",
    text: "How do you currently handle client payments and invoicing?",
    type: "single-choice",
    options: [
      { label: "Fully Automated - Subscriptions/Links (No manual work).", value: 100 },
      { label: "Mostly Smooth - I send invoices, they pay on time.", value: 80 },
      { label: "Manual Friction - I create invoices manually and track them.", value: 50 },
      { label: "Painful - I constantly chase late payments and lose track.", value: 20 },
    ]
  },
  {
    id: 10,
    category: "Call Prep",
    text: "How do you prepare for client calls?",
    type: "single-choice",
    options: [
      { label: "Instant - I get relevant data about my clients automatically.", value: 100 },
      { label: "Quick Review - I check their last email (5-10 mins).", value: 80 },
      { label: "Manual Digging - I search through files/notes (15-20 mins).", value: 50 },
      { label: "Heavy Prep - I manually compile data from everywhere (30+ mins).", value: 20 },
    ]
  },
  {
    id: 11,
    category: "Burnout Index",
    text: "What would happen to your business if you went on a vacation for 2 weeks?",
    type: "single-choice",
    options: [
      { label: "Zero stress. My business would run on autopilot. 🍹", value: 100 },
      { label: "Survival Mode: The team would keep the lights on, but growth would stop. 🛑", value: 60 },
      { label: "Chaos. I'd be putting out fires from the beach. 🚒", value: 30 },
      { label: "Game Over. The business would collapse without me. 💀", value: 0 },
    ]
  },
  {
    id: 12,
    category: "Future Systems",
    text: "Would you like an automated onboarding systems that instantly generates custom dashboards for your new clients?",
    type: "binary"
  }
];

export const DEFAULT_RESOURCES: Resource[] = [
  { 
    id: 1, 
    title: "The Operator Trap: Explained", 
    type: 'video',
    description: "Learn the core principles of replacing yourself in daily operations using the Zenith framework.",
    thumbnail: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=800&q=80",
    duration: "12:45",
    tags: ["Mindset"],
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  { 
    id: 2, 
    title: "Automating Your Content Engine", 
    type: 'video',
    description: "How to set up a content machine that runs without your constant input.",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80",
    duration: "08:30",
    tags: ["Marketing", "Automation"],
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  { 
    id: 3, 
    title: "Zero-Touch Onboarding", 
    type: 'video',
    description: "Walkthrough of the perfect client onboarding sequence.",
    thumbnail: "https://images.unsplash.com/photo-1600880292203-757bb62b4baf?auto=format&fit=crop&w=800&q=80",
    duration: "15:20",
    tags: ["Operations"],
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  },
  {
    id: 4,
    title: "The AI Support Agent",
    type: 'video',
    description: "How to train an AI to handle 90% of your customer support.",
    thumbnail: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
    duration: "10:15",
    tags: ["AI", "Support"],
    url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
  }
];
