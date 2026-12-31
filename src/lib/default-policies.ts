import type { SitePolicy, SitePolicySlug } from '@/lib/types';

export const POLICY_SLUGS: SitePolicySlug[] = [
  'terms-of-use',
  'privacy-policy',
  'mode-of-payments',
  'refund-policy',
];

export const POLICY_META: Record<
  SitePolicySlug,
  { label: string; href: string; cardTitle: string }
> = {
  'terms-of-use': {
    label: 'Terms of Service',
    href: '/terms-of-use',
    cardTitle: 'Terms of Service',
  },
  'privacy-policy': {
    label: 'Privacy Policy',
    href: '/privacy-policy',
    cardTitle: 'Privacy Policy',
  },
  'mode-of-payments': {
    label: 'Mode of Payments',
    href: '/mode-of-payments',
    cardTitle: 'Accepted Payment Methods',
  },
  'refund-policy': {
    label: 'Refund and Returns Policy',
    href: '/refund-policy',
    cardTitle: 'Refund and Returns Policy',
  },
};

export const DEFAULT_POLICIES: Record<SitePolicySlug, SitePolicy> = {
  'terms-of-use': {
    id: 'terms-of-use',
    title: 'Terms of Service',
    subtitle: 'The terms and conditions for using our website and placing orders.',
    intro:
      'Welcome to Angebote. By accessing or using our website, you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of the terms, then you may not access the Service.',
    sections: [
      {
        heading: '1. Accounts',
        body: 'When you create an account with us, you must provide information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.',
      },
      {
        heading: '2. Pre-Orders and Payment',
        body: 'Our store operates on a pre-order basis. You will be charged the initial product price upon placing a pre-order. Shipping costs are calculated and billed separately when the item is ready to ship. All payments are processed securely in Ghana Cedis (GH₵).',
      },
      {
        heading: '3. Price Offers',
        body: 'When a product allows price offers, accepted offers are honored for your cart checkout session. Abusive or fraudulent offer submissions may result in account restrictions.',
      },
      {
        heading: '4. Intellectual Property',
        body: 'The Service and its original content, features, and functionality are and will remain the exclusive property of Angebote and its licensors.',
      },
      {
        heading: '5. Links to Other Web Sites',
        body: 'Our Service may contain links to third-party web sites or services that are not owned or controlled by Angebote. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third-party web sites or services.',
      },
      {
        heading: '6. Changes',
        body: 'We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will try to provide reasonable notice prior to any new terms taking effect.',
      },
    ],
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  'privacy-policy': {
    id: 'privacy-policy',
    title: 'Privacy Policy',
    subtitle: 'How we collect, use, and protect your personal information.',
    intro:
      "Your privacy is important to us. It is Angebote's policy to respect your privacy regarding any information we may collect from you across our website.",
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'We only ask for personal information when we truly need it to provide a service to you. We collect it by fair and lawful means, with your knowledge and consent. The information we collect includes your name, email address, phone number, and shipping address for order fulfillment.',
      },
      {
        heading: '2. How We Use Your Information',
        body: 'We use the information we collect to process your pre-orders and price offers, communicate with you about your order status, and provide customer support. We do not share your personally identifying information with third parties, except as required to process payments, fulfill deliveries, or comply with the law.',
      },
      {
        heading: '3. Data Security',
        body: 'We take security seriously and use reasonable technical and administrative precautions to protect your personal information from loss, theft, and unauthorized access.',
      },
      {
        heading: '4. Cookies & Local Storage',
        body: 'We use cookies and browser storage to maintain your session, remember your preferences, and manage your shopping cart. Disabling cookies or storage may prevent certain store features from working properly.',
      },
    ],
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  'mode-of-payments': {
    id: 'mode-of-payments',
    title: 'Mode of Payments',
    subtitle: 'Supported payment methods, currency, and how billing works on Angebote.',
    intro:
      'All prices on Angebote are displayed and charged in Ghana Cedis (GH₵). Payments are processed securely through expressPay and our supported mobile money and card channels.',
    sections: [
      {
        heading: '1. Mobile Money',
        body: 'We accept instant Mobile Money payments via MTN Mobile Money and Telecel Cash. Simply select your mobile money option at checkout and follow the prompt on your phone to authorize payment.',
      },
      {
        heading: '2. Debit & Credit Cards',
        body: 'Major debit and credit cards (such as Visa and Mastercard) are supported through our secure expressPay payment gateway.',
      },
      {
        heading: '3. Pre-Order Payment Schedule',
        body: 'For pre-order items, the product cost is paid upfront to reserve your allocation. Once your order arrives and is ready for local delivery, a separate shipping invoice will be issued before dispatch.',
      },
      {
        heading: '4. Payment Security & Confirmations',
        body: 'We never store your full card details or mobile money PIN. Every completed payment generates an order confirmation and transaction record visible under My Orders.',
      },
    ],
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  'refund-policy': {
    id: 'refund-policy',
    title: 'Refund and Returns Policy',
    subtitle: 'Our policy on cancellations, returns, and refunds for orders.',
    intro:
      'At Abenadede Ventures (Angebote), we specialize in offering products on a pre-order and direct-deal basis. Please read our refund and returns policy carefully before placing an order.',
    sections: [
      {
        heading: '1. Pre-Order Cancellation',
        body: 'You may cancel your pre-order for a full refund at any time before the shipping payment has been requested. Once we notify you that the item is ready to ship and have requested the final shipping payment, the pre-order can no longer be canceled.',
      },
      {
        heading: '2. Damaged or Defective Items',
        body: 'If you receive an item that is damaged or defective, please contact our customer support within 7 days of delivery. We will work with you to arrange a replacement or a full refund, including any shipping costs paid. Photo or video evidence of the damage may be required.',
      },
      {
        heading: '3. Returns & Final Sale',
        body: 'Once an item has been shipped and delivered in good condition, the sale is considered final. We do not accept returns or exchanges for reasons other than damage or defect upon arrival, as pre-order stock is specifically allocated to fulfill each order.',
      },
      {
        heading: '4. Contact Us',
        body: 'For any questions regarding refunds or returns, please reach out via email at abenadedeventures@gmail.com or through the chat widget on our website.',
      },
    ],
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
};
