export default function Page() {
  return (
    <div className="py-4 px-10">
        <h2 className="text-4xl">Privacy Policy</h2>
      <p className="my-4">
        Welcome to PrudyAI! Your privacy is important to us. This Privacy Policy explains how we collect, use, and
        protect your personal information when you use our website and services.
      </p>

      <h2 className="mb-2 mt-6 text-2xl font-semibold">1. Information We Collect</h2>
      <p className="mb-2">We collect the following types of information:</p>
      <ul className="list-disc space-y-2 pl-6">
        <li>
          <strong>Personal Information:</strong> When you sign up or use our services, we may collect your name, email
          address, phone number, and company details.
        </li>
        <li>
          <strong>Usage Data:</strong> We collect information about how you interact with our website and services, such
          as IP address, browser type, and device information.
        </li>
        <li>
          <strong>Uploaded Content:</strong> If you upload images or other content for processing, we may store and
          analyze them as part of our service.
        </li>
        <li>
          <strong>Payment Information:</strong> If you purchase a paid plan, we collect payment details through our
          third-party payment processor.
        </li>
      </ul>

      <h2 className="mb-2 mt-6 text-2xl font-semibold">2. How We Use Your Information</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>Provide and improve our services.</li>
        <li>Communicate with you regarding updates, support, and promotional offers.</li>
        <li>Analyze usage trends to enhance user experience.</li>
        <li>Comply with legal requirements and enforce our policies.</li>
      </ul>

      <h2 className="mb-2 mt-6 text-2xl font-semibold">3. Data Sharing and Security</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>We do not sell your personal information.</li>
        <li>
          We may share your data with trusted third-party service providers who assist in delivering our services (e.g.,
          hosting, payment processing).
        </li>
        <li>We implement industry-standard security measures to protect your data from unauthorized access.</li>
      </ul>

      <h2 className="mb-2 mt-6 text-2xl font-semibold">4. Your Rights and Choices</h2>
      <ul className="list-disc space-y-2 pl-6">
        <li>You can update or delete your account information at any time.</li>
        <li>You can opt out of marketing emails by following the unsubscribe link.</li>
        <li>You may request access to or deletion of your personal data by contacting us.</li>
      </ul>

      <h2 className="mb-2 mt-6 text-2xl font-semibold">5. Data Retention</h2>
      <p className="mb-4">
        We retain your data as long as necessary to provide our services. You can request deletion of your account, and
        we will remove your data in accordance with applicable laws.
      </p>

      <h2 className="mb-2 mt-6 text-2xl font-semibold">6. Third-Party Links</h2>
      <p className="mb-4">
        Our website may contain links to third-party sites. We are not responsible for their privacy practices and
        encourage you to review their policies.
      </p>

      <h2 className="mb-2 mt-6 text-2xl font-semibold">7. Updates to This Policy</h2>
      <p className="mb-4">
        We may update this policy from time to time. Any changes will be posted on this page with an updated effective
        date.
      </p>

      <h2 className="mb-2 mt-6 text-2xl font-semibold">8. Contact Us</h2>
      <p>If you have any questions about this Privacy Policy, please contact us at:</p>
      <p>
        <strong>Email:</strong> swastik@prudyai.com
      </p>
      <p>
        <strong>Website:</strong>{" "}
        <a href="https://prudyai.com" className="text-blue-600 hover:underline">
          prudyai.com
        </a>
      </p>
    </div>
  )
}
