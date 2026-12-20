import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Legal Center | BRASSAY STUDIOS",
  description: "Terms of Service and Privacy Policies for BRASSAY CONNECT and BRASSAY AI MOVIE MAKER.",
};

const Section = ({ title, children, id }: { title: string; children: ReactNode; id?: string }) => (
  <section id={id} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 16, padding: 22, marginTop: 18 }}>
    <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 12, color: "#111827" }}>{title}</h2>
    <div style={{ color: "#374151", lineHeight: 1.75, fontSize: 15 }}>{children}</div>
  </section>
);

export default function LegalCenter() {
  return (
    <main style={{ minHeight: "100vh", background: "#f3f4f6", color: "#111827", padding: "36px 16px 64px" }}>
      <div style={{ maxWidth: 850, margin: "0 auto" }}>
        <a href="/" style={{ color: "#4f46e5", fontWeight: 700, textDecoration: "none" }}>← BRASSAY CONNECT</a>
        <header style={{ padding: "34px 0 22px" }}>
          <p style={{ letterSpacing: 3, fontSize: 12, fontWeight: 800, color: "#6366f1" }}>BRASSAY STUDIOS</p>
          <h1 style={{ fontSize: "clamp(32px, 7vw, 48px)", lineHeight: 1.1, fontWeight: 900, margin: "10px 0" }}>Legal Center</h1>
          <p style={{ color: "#4b5563", lineHeight: 1.7 }}>The terms and privacy information for BRASSAY CONNECT and BRASSAY AI MOVIE MAKER.</p>
          <p style={{ color: "#6b7280", fontSize: 13, marginTop: 10 }}>Document date: 20 December 2026 · Contact: brassaystudios@gmail.com</p>
        </header>

        <Section title="Before you use these documents">
          <p>These are publication drafts for BRASSAY STUDIOS. They describe intended service rules and data practices, but they are not a substitute for legal advice. Before relying on them, BRASSAY STUDIOS must confirm that every statement matches the apps' actual features, data flows, providers, payment arrangements, retention periods and operating details. Obtain qualified legal review for the countries where the services are offered. Do not publish a statement that is not true of the live service.</p>
        </Section>

        <Section title="1. BRASSAY CONNECT — Terms of Service">
          <p><strong>Acceptance and eligibility.</strong> By accessing BRASSAY CONNECT, you agree to these Terms. If you do not agree, do not use the service. You must be legally able to enter a binding agreement and meet any age requirement imposed by applicable law.</p>
          <p><strong>The service and accounts.</strong> BRASSAY CONNECT is intended to help people discover businesses, services and independent professionals and to submit listings. You are responsible for the accuracy of information you submit, protecting your sign-in credentials and activity under your account. Email verification may be required. We may review, reject, hide or remove listings that are incomplete, misleading, unlawful or violate these Terms.</p>
          <p><strong>Acceptable use.</strong> Do not impersonate another person, misrepresent a business, post unlawful or deceptive material, infringe intellectual-property or privacy rights, harass others, distribute malware, scrape or disrupt the service, or use the directory for spam or fraud. You must have permission to submit all names, images, logos and other material you provide.</p>
          <p><strong>Listings and user content.</strong> You retain ownership of content you submit. You give BRASSAY STUDIOS a non-exclusive, worldwide, royalty-free licence to host, store, reproduce, display and format that content only as reasonably needed to operate, promote and improve BRASSAY CONNECT. You confirm you have the rights needed to grant this licence. You can request removal of your content, subject to legal, safety, backup and operational requirements.</p>
          <p><strong>Third-party businesses.</strong> Listings are information supplied by users or other sources and are not automatically endorsements, guarantees, background checks or warranties by BRASSAY STUDIOS. Verify a provider's identity, qualifications, prices and terms independently before paying or sharing sensitive information. Any transaction or service arrangement is between you and the relevant provider unless the app expressly states otherwise.</p>
          <p><strong>Availability, suspension and termination.</strong> We may change, suspend or discontinue features and may restrict accounts or content where reasonably necessary for security, legal compliance or enforcement. You may stop using the service and may request account deletion through available account controls. Some information may be retained where required by law or for legitimate security, dispute-resolution and recordkeeping purposes.</p>
          <p><strong>Disclaimer and liability.</strong> To the extent permitted by law, the service is provided on an “as available” basis without guarantees of uninterrupted availability, listing accuracy or a particular result. Nothing in these Terms excludes liability that cannot legally be excluded. To the extent permitted by law, BRASSAY STUDIOS is not responsible for indirect or consequential losses arising from third-party listings, provider conduct or temporary service interruptions.</p>
          <p><strong>Changes and contact.</strong> We may update these Terms by publishing a revised version and date here. Continued use after an update means you accept the revised Terms where permitted by law. Contact <a href="mailto:brassaystudios@gmail.com">brassaystudios@gmail.com</a> with questions.</p>
        </Section>

        <Section id="connect-privacy" title="2. BRASSAY CONNECT — Privacy Policy">
          <p><strong>Who is responsible.</strong> BRASSAY STUDIOS operates BRASSAY CONNECT. For privacy questions, contact <a href="mailto:brassaystudios@gmail.com">brassaystudios@gmail.com</a>.</p>
          <p><strong>Information that may be processed.</strong> Depending on the features you use, this may include account details such as email address, name and account type; business or service listing details you submit; messages you send to support; and technical information such as device/browser details, IP address, logs and security events. Do not submit sensitive personal information unless a feature specifically requests it and you have a lawful reason to do so.</p>
          <p><strong>How information is used.</strong> Information may be used to create and secure accounts, verify email addresses, display and review directory listings, provide support, prevent abuse, maintain and improve the service, comply with legal obligations and resolve disputes. Public listing fields may be visible to other visitors. Account credentials should be handled by the authentication provider; BRASSAY STUDIOS should not ask you to send your password by email or support message.</p>
          <p><strong>Service providers and sharing.</strong> Information may be processed by infrastructure, hosting, database, authentication, email-delivery and security providers that support the app. It may also be disclosed when required by law, to protect users or the service, or as part of a business transfer. BRASSAY STUDIOS does not sell personal information as a business model. Confirm the actual providers and their privacy terms before publication.</p>
          <p><strong>Retention and security.</strong> We keep information for as long as needed to provide the service, meet legal obligations, resolve disputes and protect the platform. Deletion requests may not remove records that must be retained or information held in backups for a limited period. We use reasonable safeguards, but no online system can be guaranteed completely secure.</p>
          <p><strong>Your choices and rights.</strong> Depending on your location, you may have rights to access, correct, delete, restrict or object to certain processing, and to withdraw consent where processing relies on consent. You may request help by emailing <a href="mailto:brassaystudios@gmail.com">brassaystudios@gmail.com</a>. We may need to verify your identity before acting.</p>
          <p><strong>Children and international processing.</strong> BRASSAY CONNECT is not intended for children who are not legally permitted to use it. Information may be processed in countries other than your own where our service providers operate, subject to applicable safeguards. We will update this Policy if our practices change.</p>
        </Section>

        <Section title="3. BRASSAY AI MOVIE MAKER — Terms of Service">
          <p><strong>Acceptance and service scope.</strong> By using BRASSAY AI MOVIE MAKER, you agree to these Terms. The app may provide story planning, prompts, character references, local editing tools, project import/export and media-rendering features. Features can change. A planning or prompt tool does not guarantee that a finished movie, generated footage, voice or other output will be produced.</p>
          <p><strong>Accounts and credits.</strong> You are responsible for your account and its activity. If paid credits or checkout are enabled, the price, credit amount, provider terms and applicable taxes or fees must be shown before purchase. Credits may be subject to expiry, refund or usage rules disclosed at checkout and required by law. Do not assume a purchase is refundable or that credits have cash value unless the applicable checkout terms say so. Contact support for billing questions.</p>
          <p><strong>Your projects and content.</strong> You retain rights in the material you upload or create, subject to rights held by others. You are responsible for having permission to use uploaded footage, images, music, scripts, voices, likenesses, trademarks and other material. You grant BRASSAY STUDIOS permission to process your content as needed to provide the features you choose, including saving projects, editing, rendering, troubleshooting and support.</p>
          <p><strong>Outputs and responsible use.</strong> You are responsible for reviewing generated or assisted output before publishing or commercial use. Outputs may be incomplete, inaccurate, similar to material created for others or subject to third-party rights. Do not create or distribute unlawful, deceptive, exploitative, defamatory or rights-infringing material, or content that violates another person's privacy or consent. Do not use a real person's likeness or voice in a misleading or harmful way without the necessary permission.</p>
          <p><strong>Local processing and third parties.</strong> Some functions may run in your browser or on your device; other functions may rely on hosting, storage, authentication, email, payment or generation providers when enabled. Availability and costs may depend on those providers. A feature labelled unavailable or not configured should not be treated as active. Check the app's current notices before relying on any generation or export capability.</p>
          <p><strong>Ownership and licence.</strong> BRASSAY STUDIOS retains its rights in the app, branding, software and underlying technology. You retain rights you own in your input and project content. Subject to third-party rights and applicable law, you may use output generated through the app, but BRASSAY STUDIOS does not promise that output is unique, protectable by copyright or cleared for every intended use.</p>
          <p><strong>Suspension, disclaimers and liability.</strong> We may suspend access for abuse, security risks, non-payment where applicable or legal reasons. The service and outputs are provided on an “as available” basis to the extent permitted by law. We do not guarantee uninterrupted operation, a specific creative result or compatibility with every device. Nothing here limits rights or liability that cannot legally be limited.</p>
          <p><strong>Updates and contact.</strong> We may revise these Terms by publishing an updated version and date. Continued use after changes means acceptance where permitted by law. Contact <a href="mailto:brassaystudios@gmail.com">brassaystudios@gmail.com</a>.</p>
        </Section>

        <Section id="movie-privacy" title="4. BRASSAY AI MOVIE MAKER — Privacy Policy">
          <p><strong>Information processed.</strong> Depending on features used, BRASSAY AI MOVIE MAKER may process account and contact details; movie ideas, scripts, prompts, project settings and uploaded media; support messages; payment or transaction references from a payment provider; and technical, diagnostic, device and security information. Avoid uploading confidential or sensitive material unless you understand and accept how the selected feature processes it.</p>
          <p><strong>Purposes.</strong> Information may be used to authenticate users, save and restore projects, provide editing or rendering functions, process uploads, manage credits and payments, send service emails, provide support, protect the app, diagnose errors and meet legal obligations. If optional analytics or model-training uses are introduced, they must be accurately disclosed before activation.</p>
          <p><strong>Providers and transfers.</strong> Hosting, database, authentication, storage, email, payment and media-generation providers may process information when their features are enabled. Their processing is subject to their own terms and privacy policies. Information may be processed in other countries. Confirm the current providers, data locations and settings before publishing this Policy.</p>
          <p><strong>Content, retention and deletion.</strong> Project files saved to your device remain under your control. Content uploaded to or stored by the service may be retained while needed to provide the feature, maintain backups, resolve disputes or comply with law. Account or content deletion requests can be sent to <a href="mailto:brassaystudios@gmail.com">brassaystudios@gmail.com</a>; some records may remain where legally required or in backups for a limited period.</p>
          <p><strong>Security and rights.</strong> We use reasonable technical and organisational measures to protect information, but cannot guarantee absolute security. Depending on applicable law, you may request access, correction, deletion, restriction or objection to processing. We may verify your identity before responding.</p>
          <p><strong>Children and changes.</strong> The service is not intended for children who are not legally permitted to use it. We may update this Policy when features or practices change and will publish the revised date here. Questions or requests: <a href="mailto:brassaystudios@gmail.com">brassaystudios@gmail.com</a>.</p>
        </Section>

        <p style={{ color: "#6b7280", fontSize: 12, lineHeight: 1.6, marginTop: 22 }}>Last updated: 20 December 2026. These documents are draft publication text and should be checked against the actual services and applicable law before being treated as final legal terms.</p>
      </div>
    </main>
  );
}
