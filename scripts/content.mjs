// Service names, summaries and links also populate the homepage and llms.txt.
// Pricing references the corresponding offer in the homepage catalog.
export const services = {
  'ai-receptionist': {
    name: 'AI receptionist & appointment booking',
    title: 'AI Receptionist & Appointment Booking in Missoula, MT',
    summary: 'Answer questions by text after hours, collect contact details and book open appointments on your calendar.',
    intro: 'When you’re with a customer, a text-based AI receptionist can answer routine questions and offer open appointment times. You decide which requests need a person.',
    photo: 'cafe',
    example: 'A customer texts after closing',
    steps: [
      ['Answer the first question', 'Imagine a Missoula bike shop gets a message asking about a tune-up. The assistant can share the shop’s current service options and ask what kind of bike needs work.'],
      ['Offer a real opening', 'The assistant checks the service calendar for a slot long enough for that job. Once the customer chooses a time, the system can add it to the calendar and send a confirmation.'],
      ['Bring in the mechanic', 'If the customer describes a cracked frame, the assistant can pass the message and contact details to the mechanic for a judgment call.']
    ],
    scope: 'A basic text assistant can be a single project. Connecting it to booking rules, a calendar and a customer database takes more setup.',
    tiers: [0, 1],
    questions: [
      ['Will the receptionist answer phone calls?', 'This service covers written messages and appointment booking by text. If your team needs live phone coverage, bring that up on the first call so we can discuss what it would take.'],
      ['Can I keep my booking software?', 'Often, yes. I’ll check whether your system allows us to read availability and create appointments. If it only supports a booking link, the assistant can send that link and let the customer choose a time.'],
      ['What if the assistant doesn’t know the answer?', 'We’ll choose which topics it can handle, give it your approved answers and test what happens when a question falls outside those topics. Your team gets the questions that need a person.']
    ],
    prompt: 'Bring your three most common customer questions and the name of your calendar or booking tool.',
    related: ['lead-follow-up', 'hospitality']
  },
  'lead-follow-up': {
    name: 'Automated lead & estimate follow-up',
    title: 'Lead & Estimate Follow-Up Automation in Missoula, MT',
    summary: 'Follow up on open estimates, stop reminders when customers reply and pass accepted jobs to scheduling and invoicing.',
    intro: 'An estimate can sit unanswered while you’re out on the next job. I connect your estimates, email and job records so each open quote gets a timely follow-up.',
    photo: 'construction',
    example: 'A roofing estimate goes quiet',
    steps: [
      ['Start with the estimate', 'For example, a Missoula roofer sends a quote on Monday. The system records when it went out, who sent it and when to check back.'],
      ['Check for a reply', 'On Thursday, the system checks whether the estimate is still open. It can send a short note asking if the homeowner has questions. A reply pauses the reminders and alerts the estimator.'],
      ['Move accepted work to the schedule', 'Once the homeowner says yes, the system can create a job for the crew and carry the details into invoicing when the work is complete.']
    ],
    scope: 'Start with one reminder for unanswered quotes. Connect scheduling, invoices and customer records when the team is ready.',
    tiers: [0, 1],
    questions: [
      ['Can we follow up on new website leads too?', 'Yes. A contact form can send a receipt to the customer, assign the lead to a staff member and flag it if nobody follows up.'],
      ['What happens if a customer calls us back?', 'Your team can mark the estimate as answered in the tool they use today. We’ll test that status change before any reminder goes out.'],
      ['Will this work with a spreadsheet?', 'A shared sheet can work if each quote has a unique identifier, an owner, a sent date and a current status. I’ll check whether your team can keep those fields up to date.']
    ],
    prompt: 'Walk me through your last unanswered estimate. We’ll find where a reminder would have helped.',
    related: ['software-crm', 'techfix']
  },
  'web-design-local-seo': {
    name: 'Missoula web design & local SEO',
    title: 'Missoula Web Design & Local SEO for Small Businesses',
    summary: 'Give customers a fast mobile site, clear service pages and a simple way to request a quote from local search.',
    intro: 'I build websites that tell local customers what you do, where you work and how to get a quote. I also make those answers easy for search engines and AI tools to find.',
    photo: 'construction',
    example: 'A homeowner needs a deck repaired',
    steps: [
      ['Answer the question behind the search', 'A homeowner searching for deck repair in Missoula needs to know whether you handle smaller repairs, which areas you serve and how to get a price. A dedicated page can answer all three.'],
      ['Show the work', 'A photo of a finished repair, a description of what changed and an explanation of the cost help a homeowner decide whether to call. We’ll use examples you have permission to share.'],
      ['Make the next step easy', 'Give the customer a tap-to-call number and a short quote form. Track which pages bring in inquiries so you can decide where to add detail.']
    ],
    scope: 'A website with local SEO fits the connected project range. We’ll agree on the pages, content, forms and any existing URLs that need redirects.',
    tiers: [1],
    questions: [
      ['Can you improve my existing website?', 'Yes. I’ll check whether your current platform can support the pages, speed and tracking you need before recommending a rebuild.'],
      ['What is answer engine optimization (AEO)?', 'It means making answers easy to find and understand. We put service details, pricing, location and evidence in readable text and match the structured data to the page. No one can guarantee an AI citation.'],
      ['Can you help with Google Maps?', 'Yes, for eligible businesses. We can check for an existing Google Business Profile, update services and contact details, and connect it to the right pages. The owner completes any verification Google requests.']
    ],
    prompt: 'Bring your website address and a question customers ask before they request a quote.',
    related: ['lead-follow-up', 'marketing-automation']
  },
  'marketing-automation': {
    name: 'Automated social media & email marketing',
    title: 'Social Media & Email Marketing Automation in Missoula',
    summary: 'Turn one update into social posts and a customer email. Check the drafts, then schedule what you approve.',
    intro: 'Give your team one place to enter a menu change, event or opening. I set up a workflow that drafts the posts and email in your voice and sends them to you for approval.',
    photo: 'cafe',
    example: 'The weekend menu changes',
    steps: [
      ['Start with the details', 'For example, a Missoula café manager enters the new special, its price, a photo and the dates it’s available.'],
      ['Review each draft', 'The system can prepare a short social caption and a longer email for regulars. The manager can correct a detail or hold the announcement before anything goes out.'],
      ['Schedule and measure', 'Approved posts can go into your publishing calendar. A link in the email can show how many readers visit the menu or start a reservation.']
    ],
    scope: 'A single post scheduler is a small project. A shared approval process across email, social channels and reporting takes more work.',
    tiers: [0, 1],
    questions: [
      ['Can I approve everything before it goes out?', 'Yes. We can require someone on your team to approve each draft. Unapproved messages stay in the queue.'],
      ['Can we keep our email list?', 'I’ll check your email platform and how it handles subscriptions. We can use the list there so the platform continues to respect unsubscribes.'],
      ['What should I provide for the first draft?', 'Bring a recent announcement you liked, an example you would change and one upcoming event or offer. Those give us a practical way to test the tone.']
    ],
    prompt: 'Show me the last announcement you had to rewrite for more than one channel.',
    related: ['web-design-local-seo', 'competitor-monitoring']
  },
  'software-crm': {
    name: 'Custom business software & CRM integration',
    title: 'Custom Business Software & CRM Integration in Missoula',
    summary: 'Connect your customer records, payments and schedules, or build a custom dashboard or booking system.',
    intro: 'If staff copy details between a customer relationship management (CRM) system, a calendar and a billing tool, I can connect the systems or build the missing piece.',
    photo: 'workshop-small',
    example: 'One booking changes three records',
    steps: [
      ['Pick the authoritative record', 'Consider a Missoula outfitter. Its booking tool knows the trip date and group size. Its CRM holds the customer’s current contact details. We decide which tool owns each detail.'],
      ['Pass along changes', 'When a guest moves a trip, the workflow can update the guide calendar and the customer record. The office sees a warning if the new date has no guide.'],
      ['Check the exceptions', 'We test cancellations, duplicate requests and partial payments. A dashboard can show which bookings still need a staff decision.']
    ],
    scope: 'Connecting existing tools can fit a workflow project. A custom application with its own interface, payments and reporting usually needs a separate build.',
    tiers: [1, 2],
    questions: [
      ['Do we need a new CRM?', 'Often you can keep the one you have. I check whether it can share the fields and actions the team needs and what access your current plan includes.'],
      ['What happens if one system is offline?', 'We can queue an update for another attempt and flag it for review if it still fails. We’ll decide which actions, especially payments, need a person to check first.'],
      ['How do you decide whether to build custom software?', 'I compare the cost of configuring an existing tool with the cost of building and maintaining a custom one. A recurring gap that costs staff time is a good place to start.']
    ],
    prompt: 'Name two tools that should share information and the detail your team enters twice.',
    related: ['hospitality', 'techfix']
  },
  'competitor-monitoring': {
    name: 'Automated competitor monitoring',
    title: 'Automated Competitor Monitoring for Missoula Businesses',
    summary: 'Get one weekly email with changes to public prices, promotions and customer reviews, linked to the sources.',
    intro: 'I build a weekly report that shows what changed at the businesses you follow. Each finding links to the public source so you can check it before making a decision.',
    photo: 'cafe',
    example: 'A retailer plans a seasonal sale',
    steps: [
      ['Choose comparable offers', 'For example, a Missoula outdoor store wants to compare ski rental packages. We record which packages include boots, helmets or multi-day discounts.'],
      ['Check what changed', 'The report compares the latest public prices and promotions with the previous week. If a page disappears, the report can mark it unavailable instead of assuming the price dropped.'],
      ['Read the evidence', 'A short email can show the old price, new price, date and source. The owner can check whether the package changed before deciding how to respond.']
    ],
    scope: 'A recurring comparison across several sources fits a connected project. The number of sources, update schedule and reporting format determine the scope.',
    tiers: [1],
    questions: [
      ['Which competitors can we track?', 'Start with businesses your customers actually compare you with. I’ll check whether the relevant information is public and available for automated use.'],
      ['Can the report include public reviews?', 'Where the source permits it, a summary can group recurring topics and link back to the reviews. A few comments are a reason to investigate, not a measure of market share.'],
      ['Do I need a dashboard?', 'A weekly email often works well. A dashboard makes sense if you need to compare several locations, product lines or time periods.']
    ],
    prompt: 'Bring two public offers you compare regularly and tell me what would make you change your own.',
    related: ['marketing-automation', 'software-crm']
  }
};

export const studies = {
  techfix: {
    name: 'Personalized study links for TechFix',
    highlight: 'Students who received the texts were more than twice as likely to use the platform as students in the control group.',
    title: 'TechFix Case Study | Personalized Texts & Student Engagement',
    summary: 'Over three months, 74% of students who received personalized texts used the learning platform at least once, compared with 34% in the control group.',
    intro: 'Automotive students needed practice between assessments. For TechFix / ATG, I built a system that sent each student a link to the subject they needed most.',
    example: 'From assessment to morning text',
    steps: [
      ['Choose one subject', 'The starting point was each student’s weakest subject. That gave the system a specific topic to use when selecting practice material.'],
      ['Make the next step clear', 'Each morning, the student received a text with a link to relevant study material. They could follow the link directly instead of deciding what to practice first.'],
      ['Measure actual use', 'I took the system from concept to launch in two weeks. The comparison looked at the share of students in each group who started at least one platform session over three months.']
    ],
    takeaway: 'The gap was 40 percentage points. The comparison tells us about platform use. It doesn’t tell us whether students earned higher grades or finished a course.',
    prompt: 'Which action do you want a customer to take after a reminder? We can work backward from that and decide how to measure it.',
    related: ['lead-follow-up', 'software-crm']
  },
  hospitality: {
    name: 'One request, five hospitality services',
    highlight: 'I connected five APIs in eight days. The workflow ran from start to finish without manual steps.',
    title: 'Hospitality Automation Case Study | Five API Integrations',
    summary: 'A hospitality platform connected five APIs to find a restaurant, calculate a budget, write a note, issue a Stripe virtual card and notify staff in under 30 seconds.',
    intro: 'A hospitality team needed one request to set several things in motion. I built a platform that carried the details from a restaurant search through payment setup to a staff notification.',
    example: 'What happened after the request',
    steps: [
      ['Find a restaurant', 'The workflow began with a request in everyday language. An AI agent used the request to look up a restaurant, giving the next steps a specific destination.'],
      ['Prepare the budget and note', 'The agent calculated the budget and wrote the accompanying note. Both were part of the same request, so staff didn’t have to re-enter the details between tools.'],
      ['Issue a card and notify staff', 'The platform issued a Stripe virtual card and sent the notification to staff. That completed the automated sequence across five APIs.']
    ],
    takeaway: 'The five steps ran in under 30 seconds without manual intervention. That time covers the work from request to staff notification. I built the platform in eight days.',
    prompt: 'Which handoff slows down your staff? Bring one example that involves two or more tools.',
    related: ['software-crm', 'ai-receptionist']
  }
};
