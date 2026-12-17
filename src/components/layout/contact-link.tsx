import { site } from "@/config/site";

export function ContactLink() {
  if (site.contactEmail)
    return (
      <a className="link" href={`mailto:${site.contactEmail}`}>
        {site.contactEmail}
      </a>
    );
  if (site.contactUrl)
    return (
      <a className="link" href={site.contactUrl} target="_blank" rel="noopener noreferrer">
        our contact form
      </a>
    );
  return <span>a contact channel that the site owner has not published yet</span>;
}
