import { ContactLink } from "@/components/layout/contact-link";
import { ProsePage, proseMetadata } from "@/components/layout/prose-page";
import { adsConfig } from "@/config/ads";
import { analyticsConfig } from "@/config/analytics";

export const metadata = proseMetadata(
  "Privacy policy",
  "What is stored in your browser and which third parties are involved.",
  "/privacy-policy/",
);

// OWNER-REVIEW: add the data controller's identity, jurisdiction-specific rights and hosting provider before launch.
export default function PrivacyPolicyPage() {
  return (
    <ProsePage title="Privacy policy" path="/privacy-policy/" lead="Last updated December 17, 2026.">
      <h2>No accounts</h2>
      <p>
        You do not register or give us your name or email address to use this site. We run no application
        server or database for user data.
      </p>
      <h2>Data stored in your browser</h2>
      <p>
        Your theme preference, exam sessions, results, practice history and bookmarks are kept in your
        browser&apos;s local storage. They are not sent to us. You can export or delete them from the
        dashboard, or by clearing site data.
      </p>
      <h2>Hosting</h2>
      <p>
        The company that hosts the site receives standard request data, such as IP address and browser type,
        in order to deliver pages and protect the service.
      </p>
      <h2>Analytics</h2>
      {analyticsConfig.enabled ? (
        <p>
          We use Google Analytics 4 to count page views and events such as starting or finishing an exam. We
          do not send answers, scores or progress data. Consent defaults to denied until granted through the
          consent message.
        </p>
      ) : (
        <p>Analytics is not currently enabled.</p>
      )}
      <h2>Advertising</h2>
      {adsConfig.enabled ? (
        <>
          <p>
            We show ads through Google AdSense. Google and its partners may use cookies or similar identifiers
            to serve and measure ads, subject to the choices you make in the consent message. Ads are not
            shown inside timed exams.
          </p>
          <p>
            You can manage personalized advertising at{" "}
            <a
              className="link"
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Ads Settings
            </a>{" "}
            and read{" "}
            <a
              className="link"
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
            >
              how Google uses data from partner sites
            </a>
            .
          </p>
        </>
      ) : (
        <p>Advertising is not currently enabled.</p>
      )}
      <h2>Contact</h2>
      <p>
        Privacy questions can be sent through <ContactLink />.
      </p>
    </ProsePage>
  );
}
