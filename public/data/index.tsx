import { IconCalendar, IconWallet, IconBell, IconShield, IconUserPlus, IconCard } from '@/public/icons'

export const NAV_LINKS = [
  { href: '#how-it-works', label: 'How it works' },
  { href: '#worker-types', label: 'Worker types' },
  { href: '#pricing', label: 'Pricing' },
  { href: '#faq', label: 'FAQ' },
];

export const FEATURES = [
  {
    Icon: IconCalendar,
    title: 'Flexible availability',
    body: 'Set your own weekly schedule, block out dates, and pause your profile any time — you decide exactly when and how much you work.',
    tag: 'Set hours per day, week, or month',
  },
  {
    Icon: IconWallet,
    title: 'Transparent earnings',
    body: 'See exactly what you’ll earn before you accept any job. Funds are held securely in escrow and released 24 hours after completion.',
    tag: 'You keep 90% of every booking',
  },
  {
    Icon: IconBell,
    title: 'Real-time job requests',
    body: 'Get notified the moment a verified family needs care matching your skills, with a 2-hour response window to accept or decline.',
    tag: 'Live job feed with instant alerts',
  },
  {
    Icon: IconShield,
    title: 'Verified & trusted',
    body: 'NIN and credential verification keeps both clients and caregivers safe. Every review is tied to a real, completed booking.',
    tag: 'Reviews only from real bookings',
  },
];

export const STEPS = [
  {
    step: '01',
    Icon: IconUserPlus,
    title: 'Register & verify',
    body: 'Create your profile as a Healthcare Worker or Student and complete NIN identity verification. Takes under 10 minutes.',
    tags: ['NIN verification', 'Credential upload', 'Profile photo'],
  },
  {
    step: '02',
    Icon: IconCalendar,
    title: 'Set your availability',
    body: 'Choose your working hours, service categories, and hourly rate. Update or pause your schedule at any time.',
    tags: ['Weekly schedule', 'Service types', 'Hourly rate'],
  },
  {
    step: '03',
    Icon: IconCard,
    title: 'Get booked & paid',
    body: 'Accept job requests, complete care assignments, and receive secure payouts directly to your Nigerian bank account.',
    tags: ['Escrow protection', '24hr release', 'Bank transfer'],
  },
];

export const TESTIMONIALS = [
  {
    quote:
      'I was skeptical at first, but the escrow system is genuinely reassuring. I’ve never had a payment issue. My schedule is fully mine — I work school runs around my hospital shifts.',
    stat: '₦94k',
    statLabel: 'Last month',
    name: 'Adaeze Okonkwo',
    role: 'Registered Nurse · Lagos',
    initials: 'AO',
  },
  {
    quote:
      'The NIN verification process took less than a day. Families here actually read your credentials before booking — so the quality of clients is much higher than anywhere else.',
    stat: '47 jobs',
    statLabel: 'Completed',
    name: 'Chukwuemeka Eze',
    role: 'Community Health Worker · Abuja',
    initials: 'CE',
  },
  {
    quote:
      'The exam-period pause is everything. I paused for 3 weeks during my finals and came back to a full inbox. It’s helped cover my school fees while I study.',
    stat: '₦38k',
    statLabel: 'Per month avg.',
    name: 'Fatima Bello',
    role: 'Nursing Student, Year 3 · Kano',
    initials: 'FB',
  },
];

export const STATS = [
  { value: '4,200+', label: 'Active caregivers' },
  { value: '4.9/5', label: 'Average rating' },
  { value: '90%', label: 'Worker payout share' },
  { value: '98%', label: 'Payment success' },
];

export const FAQS = [
  {
    q: 'How does NIN verification work?',
    a: 'You submit your National Identification Number along with a government-issued ID and a live selfie. Our admin team reviews and confirms your identity, typically within 48 hours.',
  },
  {
    q: 'How do escrow payouts protect me?',
    a: 'When a client pays for a booking, funds are held in escrow — not released to CareGiverNG or the client. Once you mark a job complete, the payout is released to your bank account 24 hours later.',
  },
  {
    q: 'How does job matching work?',
    a: 'You appear in search and receive job requests based on your service categories, location, and availability calendar. You get a 2-hour window to accept or decline each request.',
  },
  {
    q: 'Can I really pause or change my schedule any time?',
    a: 'Yes. Your weekly schedule, date blocks, and a full availability pause toggle are all editable from your dashboard whenever you like — changes only affect new requests, never bookings already confirmed.',
  },
  {
    q: 'What types of care work are available?',
    a: 'Elderly care, special needs care, post-hospital recovery, nursing care, child care support, physiotherapy assistance, overnight care, and live-in care. Some clinical categories require a licensed Healthcare Worker.',
  },
  {
    q: 'Is there a minimum number of hours I must work?',
    a: 'No. There’s no minimum — set as few or as many hours as fit your schedule, and pause entirely whenever you need to.',
  },
];