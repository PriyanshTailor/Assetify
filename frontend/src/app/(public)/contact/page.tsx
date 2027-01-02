import { Mail, MessageCircle } from "lucide-react";
import { ContactForm } from "@/components/public/contact-form";
import { Eyebrow } from "@/components/public/public-content";
import { publicMetadata } from "@/lib/site-metadata";
export const metadata = publicMetadata(
  "Contact Assetify",
  "Prepare a question about Assetify’s learning experience and plans.",
);
export default function ContactPage() {
  return (
    <section className="public-wrap contact-layout">
      <div className="contact-intro">
        <Eyebrow>Contact</Eyebrow>
        <h1>
          Let’s start with a <em>question.</em>
        </h1>
        <p>
          Share what you would like to understand about Assetify, its learning
          approach or the plan structure.
        </p>
        <div className="contact-detail">
          <MessageCircle size={19} />
          <span>
            <strong>We’re shaping the experience</strong>
            <small>Message delivery is not connected in this preview.</small>
          </span>
        </div>
        <div className="contact-detail">
          <Mail size={19} />
          <span>
            <strong>No support address configured</strong>
            <small>We have not published an email contact yet.</small>
          </span>
        </div>
      </div>
      <div className="contact-form-card">
        <h2>Prepare a message</h2>
        <p>Check that the details are complete before you continue.</p>
        <ContactForm />
      </div>
    </section>
  );
}
