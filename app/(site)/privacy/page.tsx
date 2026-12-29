import { LegalShell } from '@/components/site/legal-shell'
import { pageMetadata } from '@/lib/metadata'
import { fullAddress, site } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Privacy Policy',
  description:
    'How Mathare Community Centre Library collects, uses and protects personal information shared through this website.',
  path: '/privacy',
})

export default function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      description="How Mathare Community Centre Library handles personal information shared through this website."
      lastUpdated="29 December 2026"
    >
      <p>
        This Privacy Policy explains how Mathare Community Centre Library (&quot;the library&quot;,
        &quot;we&quot;, &quot;us&quot;) handles personal information collected through this
        website. The library is operated by {site.operator} and is based in Mathare, Nairobi,
        Kenya.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>
          <strong>Contact form:</strong> your name, email address, phone number (if you choose to
          provide it), the topic of your message and the message itself.
        </li>
        <li>
          <strong>Student Hub accounts (where available):</strong> your name and email address,
          any profile details you add, and session cookies that keep you signed in.
        </li>
        <li>
          <strong>Usage information:</strong> aggregated, non-identifying page-view statistics
          from our hosting provider&apos;s privacy-friendly analytics. We do not use advertising
          cookies.
        </li>
      </ul>

      <h2>2. How we use your information</h2>
      <ul>
        <li>To respond to your enquiry or request.</li>
        <li>To operate the Student Hub and provide student accounts where they are available.</li>
        <li>To understand how the website is used so we can improve it.</li>
        <li>To keep the website secure and prevent misuse.</li>
      </ul>

      <h2>3. Legal basis</h2>
      <p>
        We process personal information in line with Kenya&apos;s Data Protection Act, 2019. We
        rely on your consent when you submit the contact form or create a student account, on our
        legitimate interest in operating and securing this website, and on any other basis
        permitted by law.
      </p>

      <h2>4. Sharing your information</h2>
      <p>
        We do not sell personal information. We share it only with service providers that help
        run this website, such as our hosting provider (Vercel), our email delivery provider
        (Resend, where configured) and our database provider for the Student Hub (Supabase, where
        configured). These providers process information on our behalf. We may also disclose
        information where the law requires it.
      </p>

      <h2>5. How long we keep information</h2>
      <p>
        Enquiry messages are kept only as long as needed to respond to your request and maintain
        the library&apos;s records. Student account information is kept while the account is
        active, then deleted or archived as required by law. Aggregated usage statistics do not
        identify individual visitors.
      </p>

      <h2>6. Your rights</h2>
      <p>
        Under the Data Protection Act, 2019 you may ask for access to the personal information we
        hold about you, request correction or deletion, object to certain processing, or ask us to
        restrict it. To make a request, contact us using the details below. You also have the
        right to lodge a complaint with the Office of the Data Protection Commissioner in Kenya.
      </p>

      <h2>7. Keeping information safe</h2>
      <p>
        We use reasonable technical and organisational measures to protect personal information.
        No method of transmission over the internet is completely secure, so please do not send
        sensitive personal information or payment details through this website.
      </p>

      <h2>8. Children</h2>
      <p>
        This website is intended for a general audience. Pupils under 18 should use the contact
        form with the help of a parent or guardian, and student accounts are only available where
        the Student Hub is enabled and with appropriate consent.
      </p>

      <h2>9. Other websites</h2>
      <p>
        This website links to other sites, such as Google Maps. We are not responsible for the
        privacy practices of those sites.
      </p>

      <h2>10. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. When we do, we will change the &quot;last
        updated&quot; date at the top of this page.
      </p>

      <h2>11. Contact us</h2>
      <p>
        Mathare Community Centre Library
        <br />
        {fullAddress}
        <br />
        Email:{' '}
        <a href={`mailto:${site.email}`}>{site.email}</a>
        <br />
        Phone:{' '}
        <a href={site.phoneHref}>{site.phone}</a>
      </p>
    </LegalShell>
  )
}
