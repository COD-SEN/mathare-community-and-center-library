import { LegalShell } from '@/components/site/legal-shell'
import { pageMetadata } from '@/lib/metadata'
import { fullAddress, site } from '@/lib/site'

export const metadata = pageMetadata({
  title: 'Terms of Use',
  description:
    'The terms that apply when you use the Mathare Community Centre Library website.',
  path: '/terms',
})

export default function TermsPage() {
  return (
    <LegalShell
      title="Terms of Use"
      description="The terms that apply when you use the Mathare Community Centre Library website."
      lastUpdated="29 December 2026"
    >
      <p>
        These Terms of Use apply to this website, published by Mathare Community Centre Library,
        which is operated by {site.operator}. By using this website you agree to these terms. If
        you do not agree, please do not use the website.
      </p>

      <h2>1. Using this website</h2>
      <p>
        You may use this website to learn about the library, its programmes and its partners, to
        get in touch with the library, and to use the Student Hub where it is available. You agree
        not to misuse the website, interfere with its operation, attempt to access areas you are
        not authorised to use, or submit false or misleading information.
      </p>

      <h2>2. Content and accuracy</h2>
      <p>
        We aim to keep the information on this website accurate and up to date. The figures we
        publish are supplied by the library, including 200+ pupils and students served and 790+
        monthly library visits. Programme details and opening hours may change, so please contact
        the library before making a special trip. The website is provided for general information
        and without warranties of any kind.
      </p>

      <h2>3. Images and intellectual property</h2>
      <p>
        The text, design, graphics and photographs on this website belong to the library or{' '}
        {site.operator}, or are used with permission. Photographs of the library may not be
        copied or reused without our written permission. You may share links to our pages, but
        you may not copy or reuse our content for commercial purposes without our written
        permission.
      </p>

      <h2>4. Student Hub (where available)</h2>
      <ul>
        <li>Provide accurate information when you register a student account.</li>
        <li>Keep your login details private and let the library know if you think they are compromised.</li>
        <li>Use the Student Hub only for its intended learning and library purposes.</li>
      </ul>
      <p>
        The library may suspend or close an account that is misused or that contains false
        information.
      </p>

      <h2>5. Donations and payments</h2>
      <p>
        This website does not currently process donations or payments. Information about giving is
        provided so you can contact the library directly. Never send card numbers, mobile money
        PINs or banking passwords through the contact form or by email.
      </p>

      <h2>6. Links to other websites</h2>
      <p>
        This website includes links to third-party services, such as Google Maps. Those services
        are governed by their own terms and privacy policies, and we are not responsible for their
        content or practices.
      </p>

      <h2>7. Limitation of liability</h2>
      <p>
        To the extent permitted by law, the library and {site.operator} are not liable for any
        loss arising from your use of this website or from reliance on its content. Nothing in
        these terms limits liability that cannot be limited by law.
      </p>

      <h2>8. Changes to these terms</h2>
      <p>
        We may update these terms from time to time. The version published on this page, with the
        &quot;last updated&quot; date shown above, is the version that applies.
      </p>

      <h2>9. Governing law</h2>
      <p>
        These terms are governed by the laws of Kenya, and any dispute will be subject to the
        jurisdiction of the courts of Kenya.
      </p>

      <h2>10. Contact us</h2>
      <p>
        Mathare Community Centre Library
        <br />
        {fullAddress}
        <br />
        Email: <a href={`mailto:${site.email}`}>{site.email}</a>
        <br />
        Phone: <a href={site.phoneHref}>{site.phone}</a>
      </p>
    </LegalShell>
  )
}
