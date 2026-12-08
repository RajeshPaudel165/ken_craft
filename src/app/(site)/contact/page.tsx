import { contactAction } from "@/app/(site)/public-actions";
import { ActionForm } from "@/components/ActionForm";
import { Container, Field, inputCls, PageTitle } from "@/components/ui";
import { company } from "@/lib/site";

export const metadata = { title: "Contact | KenCraft" };

export default function ContactPage() {
  return (
    <>
      <PageTitle crumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]} eyebrow="Contact" title="Talk to our sales team." />
      <Container>
        <div className="grid gap-10 md:grid-cols-2">
          <address className="space-y-4 rounded-3xl bg-surface p-8 text-sm not-italic">
            <p>{company.legalName}<br />{company.address[0]}<br />{company.address[1]}</p>
            <p>Toll free {company.tollFree}<br />{company.phone}</p>
            <p><a href={`mailto:${company.email}`} className="text-accent">{company.email}</a></p>
            <p className="text-muted">{company.hours}</p>
          </address>
          <ActionForm action={contactAction} submit="Send message" replaceOnSuccess>
            <Field label="Your name" name="name" required autoComplete="name" />
            <Field label="Email" name="email" type="email" required autoComplete="email" />
            <Field label="Message" name="message" required>
              <textarea name="message" required rows={5} maxLength={3000} className={inputCls} />
            </Field>
          </ActionForm>
        </div>
      </Container>
    </>
  );
}
