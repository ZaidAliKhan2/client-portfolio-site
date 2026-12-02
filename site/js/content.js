// Edit the confirmations here. Reused answers also supply the order steps and footer.
const details = {
  advance: 'I require an advance payment of up to 50% of the order total.',
  methods: 'I accept card payments, Easypaisa, NayaPay and SadaPay.',
  delivery: 'I deliver nationwide across Pakistan.',
  supplied: '[CONFIRM: painting on customer-supplied fabric]',
  otherWork: '[CONFIRM: whether I take bag and painting orders]',
  progress: '[CONFIRM: progress photos]',
  care: '[CONFIRM: washing and care]',
  returns: '[CONFIRM: returns and exchanges for custom pieces]',
  city: 'Karachi',
  hours: 'Orders open 24/7',
};
window.CONTENT = {
  details,
  canonical: '[CONFIRM: production website URL]',
  goatCounter: '[CONFIRM: GoatCounter site code]',
  social: { instagram: 'https://www.instagram.com/rang_e_raah/' }, // Set the full verified profile URL to show the link.
  orderable: { Dupatta: true, Suit: true, Bag: false, Painting: false },
  faq: [
    ['Can I get names or my own lines written in Urdu?', 'Yes. I can write names, dates and your own lines directly on the organza. Send the exact wording with your idea.'],
    ['Can I choose the colours and flowers?', 'Yes. Share the colours and flowers you have in mind. I’ll confirm the design with you over chat.'],
    ['How do I order and pay?', 'Start on WhatsApp or send me a DM on TikTok. ' + details.methods + ' ' + details.advance],
    ['Where do you deliver?', details.delivery],
    ['Can you paint on a dupatta or suit I send?', details.supplied],
    ['Do you take orders for bags and paintings?', details.otherWork],
    ['Will mine look exactly like the photos?', 'Every piece is painted by hand, so details vary slightly. ' + details.progress],
    ['How do I wash and care for it?', details.care],
    ['Can I return or exchange a custom piece?', details.returns]
  ]
};
