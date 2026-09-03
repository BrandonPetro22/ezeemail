import { Email, EmailAccount, EmailRule } from '../types';

export const SEED_ACCOUNTS: EmailAccount[] = [
  {
    id: 'all',
    name: 'Unified All Inboxes',
    email: 'alex.morgan@unified',
    provider: 'work',
    color: '#0284c7', // Sky blue
    unreadCount: 4,
  },
  {
    id: 'work-outlook',
    name: 'Work (Outlook 365)',
    email: 'alex.morgan@contoso-tech.com',
    provider: 'outlook',
    color: '#0078d4', // Outlook corporate blue
    unreadCount: 2,
  },
  {
    id: 'personal-icloud',
    name: 'Personal (iCloud)',
    email: 'alex.morgan@icloud.com',
    provider: 'icloud',
    color: '#6366f1', // Indigo / Apple style
    unreadCount: 2,
  },
  {
    id: 'dev-projects',
    name: 'Projects & Code',
    email: 'amorgan.dev@fastmail.com',
    provider: 'work',
    color: '#0d9488', // Teal
    unreadCount: 0,
  },
];

export const SEED_EMAILS: Email[] = [
  {
    id: 'email-1',
    accountId: 'work-outlook',
    accountName: 'Work (Outlook 365)',
    sender: 'Elena Vance',
    senderEmail: 'elena.vance@contoso-tech.com',
    avatar: 'EV',
    recipient: 'Alex Morgan',
    recipientEmail: 'alex.morgan@contoso-tech.com',
    subject: 'Q3 Product Roadmap Review & Executive Deck [Action Required]',
    preview: 'Hi Alex, please find the updated slides attached. We need your sign-off on the API migration timeline before Friday 2 PM...',
    body: `Hi Alex,

Hope your week is off to a great start.

I've attached the finalized version of the Q3 Roadmap presentation for tomorrow's executive leadership review. Overall feedback from engineering and product marketing has been incorporated.

Key areas where we specifically need your input before Friday at 2:00 PM EST:
1. Confirm the target launch date for the Unified Search service (Slide 14).
2. Validate whether infrastructure costs for the vector database scale linearly with our projected 300k DAU tier (Slide 19).
3. Review slide 22 for the customer migration phase-out dates.

If everything looks good, please reply with your formal sign-off or leave in-line comments directly on the slide deck.

Thanks for your prompt review!

Elena Vance
VP of Product Engineering | Contoso Tech`,
    date: '10:42 AM',
    timestamp: Date.now() - 1000 * 60 * 42,
    isRead: false,
    isFlagged: true,
    isPinned: true,
    folder: 'inbox',
    category: 'Primary',
    urgency: 'urgent',
    aiSummary: {
      summary: 'Elena requests sign-off on the Q3 Roadmap deck by Friday 2:00 PM EST, specifically covering search launch dates, infra vector costs, and migration phases.',
      keyPoints: [
        'Final executive roadmap deck prepared for leadership review.',
        'Target deadline for feedback is Friday at 2:00 PM EST.',
        'Key focus: Search service launch date (Slide 14) and vector db infra budget (Slide 19).',
      ],
      actionItems: [
        'Review Slide 14 for Unified Search launch date',
        'Validate vector database infrastructure budget on Slide 19',
        'Send formal sign-off to Elena before Friday 2:00 PM EST',
      ],
      urgency: 'urgent',
      category: 'Action Required',
      suggestedReplies: [
        'Reviewed the slides. Everything looks on point—approved for presentation.',
        'Working on the infra cost validation now; will send notes by 1 PM.',
        'Slide 14 date needs to shift by 1 week. Can we do a quick 10-min huddle?',
      ],
    },
    attachments: [
      { name: 'Q3_Executive_Roadmap_Final_v4.pptx', size: '14.2 MB', type: 'presentation' },
      { name: 'Infra_Cost_Projections_FY26.xlsx', size: '2.1 MB', type: 'spreadsheet' },
    ],
    calendarInvite: {
      eventTitle: 'Executive Roadmap Sign-off & Alignment',
      time: 'Tomorrow, 3:00 PM - 4:00 PM EST',
      location: 'Microsoft Teams / Room 402',
      status: 'pending',
    },
  },
  {
    id: 'email-2',
    accountId: 'personal-icloud',
    accountName: 'Personal (iCloud)',
    sender: 'Sarah Jenkins',
    senderEmail: 'sarah.j@gmail.com',
    avatar: 'SJ',
    recipient: 'Alex Morgan',
    recipientEmail: 'alex.morgan@icloud.com',
    subject: 'Weekend Cabin Trip Itinerary & Packing Guide 🌲',
    preview: 'Hey Alex! So excited for this weekend. Here is the cabin access code, grocery list breakdown, and trail map...',
    body: `Hey Alex!

Can't believe the cabin trip is finally this weekend! The weather forecast looks crisp and clear up by Mount Rainier.

A few quick updates:
- Check-in is Friday after 4:00 PM. Keypad lock code is: 4892#.
- David and Maya are bringing the grill supplies and breakfast items. Could you grab the s'mores ingredients and firewood bundle on your way up?
- We're planning the Skyline Trail hike for Saturday morning around 9:30 AM before the main trailhead gets crowded.

Let me know if your arrival time changes or if you need any directions. See you Friday!

Warmly,
Sarah`,
    date: '9:15 AM',
    timestamp: Date.now() - 1000 * 60 * 135,
    isRead: false,
    isFlagged: false,
    folder: 'inbox',
    category: 'Primary',
    urgency: 'normal',
    aiSummary: {
      summary: 'Sarah shared logistics for the weekend cabin trip at Mount Rainier, including the keypad code (4892#), grocery requests, and Saturday morning hike plans.',
      keyPoints: [
        'Cabin check-in Friday after 4 PM with lock code 4892#.',
        'Alex requested to bring s\'mores ingredients and firewood.',
        'Saturday hike planned for 9:30 AM at Skyline Trail.',
      ],
      actionItems: [
        'Pick up firewood bundle and s\'mores ingredients before drive',
        'Save cabin lock code (4892#) offline',
      ],
      urgency: 'normal',
      category: 'Information',
      suggestedReplies: [
        'Awesome! I will grab the firewood and s\'mores treats on my way up.',
        'Lock code saved! See you Friday around 5:30 PM.',
      ],
    },
  },
  {
    id: 'email-3',
    accountId: 'work-outlook',
    accountName: 'Work (Outlook 365)',
    sender: 'AWS Cloud Billing',
    senderEmail: 'no-reply-billing@amazon.com',
    avatar: 'AW',
    recipient: 'Alex Morgan',
    recipientEmail: 'alex.morgan@contoso-tech.com',
    subject: 'Amazon Web Services Invoice Available - Account #9482-1102',
    preview: 'Your AWS billing statement for the billing period August 1 - August 31 is now ready for view. Total amount: $1,284.40...',
    body: `Hello Alex Morgan,

This is a billing notification for your AWS Account: 9482-1102 (Contoso Production Cluster).

Summary of Charges:
Billing Period: Aug 1, 2026 - Aug 31, 2026
Total Charges: $1,284.40 USD
Payment Method: Automatic corporate credit card on file (Visa ending in 4108)
Status: Paid in full

Breakdown by Service:
- Amazon ECS / Fargate Containers: $684.20
- Amazon RDS PostgreSQL Multi-AZ: $390.10
- Amazon CloudFront & Route53: $110.10
- AWS OpenSearch Service: $100.00

You can download your official tax invoice or view billing breakdown directly in the AWS Billing & Cost Management console.

Thank you for choosing Amazon Web Services.`,
    date: 'Yesterday',
    timestamp: Date.now() - 1000 * 60 * 60 * 20,
    isRead: true,
    isFlagged: false,
    folder: 'receipts',
    category: 'Receipts',
    urgency: 'low',
    aiSummary: {
      summary: 'Monthly AWS production billing statement totaling $1,284.40 paid via corporate Visa. Primary expenses: ECS containers and RDS database.',
      keyPoints: [
        'Total charges: $1,284.40 for August 2026.',
        'Payment status: Paid in full via card ending in 4108.',
        'Largest expense: ECS/Fargate ($684.20) and RDS ($390.10).',
      ],
      actionItems: [
        'Archive to Finance folder for quarterly expense reconciliation',
      ],
      urgency: 'low',
      category: 'Finance/Receipt',
      suggestedReplies: [
        'Forward to accounting@contoso-tech.com',
        'Mark as filed',
      ],
    },
    attachments: [
      { name: 'AWS_Tax_Invoice_Aug2026_94821102.pdf', size: '280 KB', type: 'document' },
    ],
  },
  {
    id: 'email-4',
    accountId: 'personal-icloud',
    accountName: 'Personal (iCloud)',
    sender: 'United Airlines',
    senderEmail: 'confirmation@united.com',
    avatar: 'UA',
    recipient: 'Alex Morgan',
    recipientEmail: 'alex.morgan@icloud.com',
    subject: 'Your flight confirmation - San Francisco (SFO) to Seattle (SEA) [Conf: X84KLP]',
    preview: 'eTicket confirmation for Alex Morgan. Departure: Flight UA 1420 on Sept 18 at 08:30 AM from Terminal 3...',
    body: `Dear Alex Morgan,

Thank you for booking with United Airlines. Here are your trip details:

Confirmation Code: X84KLP
Ticket Number: 0162489100234

FLIGHT 1: SFO -> SEA
- Flight: UA 1420 (Boeing 737 MAX 9)
- Date: Thursday, Sep 18, 2026
- Departs: 08:30 AM (San Francisco Intl - SFO Terminal 3)
- Arrives: 10:48 AM (Seattle-Tacoma Intl - SEA)
- Seat: 12F (Economy Plus - Window)
- Baggage: 1 Carry-on included, 1 Personal item

Check-in begins 24 hours prior to departure via the United app. Please arrive at the airport at least 90 minutes before scheduled departure for TSA screening.

Safe travels!`,
    date: 'Sep 2',
    timestamp: Date.now() - 1000 * 60 * 60 * 48,
    isRead: false,
    isFlagged: true,
    folder: 'inbox',
    category: 'Primary',
    urgency: 'normal',
    aiSummary: {
      summary: 'Flight confirmation for UA 1420 from SFO to SEA on Sep 18, departing 8:30 AM. Confirmation code X84KLP, seat 12F.',
      keyPoints: [
        'Trip: SFO to SEA on Sep 18, 2026.',
        'Departure 8:30 AM, arrives 10:48 AM.',
        'Seat 12F, confirmation code X84KLP.',
      ],
      actionItems: [
        'Add flight to Apple Calendar',
        'Check in 24 hours prior (Sep 17 at 8:30 AM)',
      ],
      urgency: 'normal',
      category: 'Meeting/Calendar',
      suggestedReplies: [
        'Add to Calendar',
        'Save boarding pass offline',
      ],
    },
    calendarInvite: {
      eventTitle: 'Flight UA 1420 (SFO to SEA)',
      time: 'Sep 18, 2026, 8:30 AM - 10:48 AM',
      location: 'SFO Terminal 3 -> SEA',
      status: 'accepted',
    },
  },
  {
    id: 'email-5',
    accountId: 'dev-projects',
    accountName: 'Projects & Code',
    sender: 'GitHub Notifications',
    senderEmail: 'notifications@github.com',
    avatar: 'GH',
    recipient: 'Alex Morgan',
    recipientEmail: 'amorgan.dev@fastmail.com',
    subject: '[acme/core-engine] Pull Request #342 merged: Optimize vector index query latency',
    preview: 'Merged #342 into main. 12 files changed, +382 -94 lines. Benchmarks show a 42% latency improvement in p99 lookups...',
    body: `acme / core-engine

Pull Request #342: "Optimize vector index query latency"
Author: @michaelt
Status: MERGED into main (commit 8fa31d2)

Summary of changes:
- Replaced linear similarity fallback with hierarchical navigable small-world (HNSW) graphs.
- Memory consumption trimmed by 18% using uint8 quantized embedding storage.
- p99 search latency reduced from 84ms to 48ms under sustained 2,500 RPS load.

All 148 CI checks passed on Ubuntu-latest. Production deployment will trigger on tomorrow's scheduled maintenance window.

View PR on GitHub: https://github.com/acme/core-engine/pull/342`,
    date: 'Sep 1',
    timestamp: Date.now() - 1000 * 60 * 60 * 72,
    isRead: true,
    isFlagged: false,
    folder: 'inbox',
    category: 'Updates',
    urgency: 'low',
    aiSummary: {
      summary: 'PR #342 merged into main with 42% p99 latency drop and 18% memory reduction via HNSW and quantized embeddings.',
      keyPoints: [
        'PR #342 successfully merged into main.',
        'p99 query latency decreased from 84ms to 48ms.',
        'Deploying in tomorrow\'s scheduled maintenance window.',
      ],
      actionItems: [],
      urgency: 'low',
      category: 'Information',
      suggestedReplies: [
        'Great work team on the HNSW optimization!',
        'Acknowledged. Monitoring p99 metrics post-deploy.',
      ],
    },
  },
  {
    id: 'email-6',
    accountId: 'personal-icloud',
    accountName: 'Personal (iCloud)',
    sender: 'The Morning Brew & TLDR Tech',
    senderEmail: 'dan@tldrnewsletter.com',
    avatar: 'TL',
    recipient: 'Alex Morgan',
    recipientEmail: 'alex.morgan@icloud.com',
    subject: 'TLDR Tech: The rise of agentic coding workflows & open-weights models',
    preview: 'Top stories: AI assistants evolving from autocompletion to end-to-end agents, new low-latency vision models...',
    body: `Good morning tech enthusiasts! Here's your 5-minute daily briefing:

BIG TECH ROUNDUP:
1. Agentic Coding Goes Mainstream: Engineering teams report moving beyond inline code completions to autonomous multi-file refactoring agents capable of running verified local builds.
2. Next-Gen Display Tech: Low-power OLED displays show 30% battery efficiency gains for mobile devices.
3. Open Source Robotics: ROS 3 foundation announces unified simulation environment for humanoid manipulation.

QUICK LINKS:
- How SQLite scales to billions of queries in edge databases
- CSS container queries 2 years later: best practices and gotchas
- Open-weights reasoning models reach parity on graduate benchmark suites

Catch you tomorrow!
The TLDR Team`,
    date: 'Aug 30',
    timestamp: Date.now() - 1000 * 60 * 60 * 120,
    isRead: true,
    isFlagged: false,
    folder: 'newsletters',
    category: 'Promotions',
    urgency: 'low',
    aiSummary: {
      summary: 'Daily tech digest spotlighting agentic coding workflows, OLED power efficiency breakthroughs, and SQLite edge database scaling.',
      keyPoints: [
        'Agentic AI assistants moving to autonomous multi-file refactoring.',
        'OLED displays achieving 30% energy reductions.',
        'Curated technical deep-dives on edge SQLite and CSS container queries.',
      ],
      actionItems: [],
      urgency: 'low',
      category: 'Newsletter',
      suggestedReplies: [
        'Archive newsletter',
      ],
    },
  },
  {
    id: 'email-7',
    accountId: 'work-outlook',
    accountName: 'Work (Outlook 365)',
    sender: 'Marcus Brody',
    senderEmail: 'marcus.brody@security-audit.com',
    avatar: 'MB',
    recipient: 'Alex Morgan',
    recipientEmail: 'alex.morgan@contoso-tech.com',
    subject: 'Security Audit: Annual SOC2 Compliance Attestation Complete',
    preview: 'Alex, we are pleased to inform you that Contoso Tech has officially passed the SOC2 Type II audit with zero exceptions...',
    body: `Hi Alex and Security Committee,

We are thrilled to share that our independent security assessment for SOC2 Type II compliance has officially concluded.

Key highlights:
- Audit Period: Sep 1, 2025 - Aug 31, 2026
- Result: Clean report with zero non-conformities or noted exceptions across all Trust Services Criteria (Security, Availability, and Confidentiality).
- Customer Portal: The attestation letter and finalized audit report have been uploaded to our secure compliance repository.

We want to thank engineering and ops for maintaining rigorous continuous audit trails and automated access reviews throughout the year.

The formal report PDF is attached for distribution to enterprise prospects under NDA.

Best,
Marcus Brody, CISSP
Lead Auditor`,
    date: 'Aug 29',
    timestamp: Date.now() - 1000 * 60 * 60 * 140,
    isRead: true,
    isFlagged: true,
    folder: 'inbox',
    category: 'Primary',
    urgency: 'normal',
    aiSummary: {
      summary: 'Contoso Tech has passed the annual SOC2 Type II audit with zero exceptions across all Trust Services Criteria.',
      keyPoints: [
        'Audit complete with clean report and zero exceptions.',
        'Attestation letter uploaded to compliance repository.',
        'Report available for NDA prospective customers.',
      ],
      actionItems: [
        'Distribute finalized SOC2 report to sales enablement team',
      ],
      urgency: 'normal',
      category: 'Information',
      suggestedReplies: [
        'Fantastic news Marcus! Thanks to everyone who helped ensure compliance.',
        'Received. Forwarding to the enterprise sales pipeline.',
      ],
    },
    attachments: [
      { name: 'Contoso_SOC2_TypeII_FinalReport_2026.pdf', size: '3.8 MB', type: 'document' },
    ],
  },
  {
    id: 'email-8',
    accountId: 'personal-icloud',
    accountName: 'Personal (iCloud)',
    sender: 'Nordstrom Rewards',
    senderEmail: 'promotions@nordstrom.com',
    avatar: 'NR',
    recipient: 'Alex Morgan',
    recipientEmail: 'alex.morgan@icloud.com',
    subject: 'Labor Day Weekend Exclusive: 40% Off Selected Autumn Outerwear',
    preview: 'Save big on seasonal essentials, jackets, and boots. Plus, earn 3x points on all orders placed before Monday midnight...',
    body: `Exclusive Member Perks:

The Fall Collection is here. For a limited time, enjoy up to 40% off selected outerwear, knitwear, and boots from top designers.

Offer highlights:
- Extra 15% off with code FALLREADY
- Free 2-day shipping on orders over $100
- 3X Nordstrom points through Monday midnight

Shop in-store or online today. Exclusions apply.`,
    date: 'Aug 28',
    timestamp: Date.now() - 1000 * 60 * 60 * 160,
    isRead: false,
    isFlagged: false,
    folder: 'inbox',
    category: 'Promotions',
    urgency: 'low',
    aiSummary: {
      summary: 'Promotional announcement for Nordstrom autumn outerwear sale with up to 40% off and 3x points through Monday.',
      keyPoints: [
        '40% discount on select fall outerwear and boots.',
        'Code FALLREADY for extra 15% off.',
        'Expires Monday midnight.',
      ],
      actionItems: [],
      urgency: 'low',
      category: 'Promotions',
      suggestedReplies: [
        'Delete promotional email',
        'Unsubscribe',
      ],
    },
  },
];

export const INITIAL_RULES: EmailRule[] = [
  {
    id: 'rule-receipts',
    name: 'Auto-File Billing Receipts & Invoices',
    conditionField: 'subject',
    conditionOperator: 'contains',
    conditionValue: 'invoice',
    actionType: 'move',
    targetFolder: 'receipts',
    enabled: true,
    explanation: 'Automatically moves billing invoices, Stripe receipts, and AWS statements into the Receipts folder.',
    appliedCount: 14,
  },
  {
    id: 'rule-newsletters',
    name: 'Group Newsletters & Daily Digests',
    conditionField: 'category',
    conditionOperator: 'equals',
    conditionValue: 'Promotions',
    actionType: 'move',
    targetFolder: 'newsletters',
    enabled: true,
    explanation: 'Sends marketing digests and daily tech roundups to Newsletters to prevent inbox clutter.',
    appliedCount: 32,
  },
  {
    id: 'rule-urgent-vip',
    name: 'Flag Executive & Urgent Deliverables',
    conditionField: 'subject',
    conditionOperator: 'contains',
    conditionValue: 'Action Required',
    actionType: 'flag',
    enabled: true,
    explanation: 'Flags high-priority emails requiring immediate action or executive sign-off.',
    appliedCount: 8,
  },
];
